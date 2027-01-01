//go:build windows

// Mapa astral para Windows: uma janela com a app web lá dentro, servida a
// partir do próprio EXE, sem internet. Usa o WebView2, que vem com o Windows.
package main

import (
	"embed"
	"fmt"
	"io/fs"
	"math"
	"mime"
	"net/url"
	"os"
	"path"
	"path/filepath"
	"runtime"
	"strings"
	"unsafe"

	"github.com/wailsapp/go-webview2/pkg/edge"
	"github.com/wailsapp/go-webview2/webviewloader"
	"golang.org/x/sys/windows"
)

//go:embed all:web
var ficheiros embed.FS

const (
	titulo = "Mapa astral"
	classe = "MapaAstralJanela"

	// NÃO MUDAR: as pessoas e as versões do algoritmo ficam guardadas por
	// endereço e nesta pasta. Mudar um dos dois faz a app abrir vazia.
	origem = "https://mapa-astral.localhost"
	pasta  = "MapaAstral"

	// COREWEBVIEW2_PERMISSION_KIND_MULTIPLE_AUTOMATIC_DOWNLOADS, que falta na biblioteca.
	permissaoVariosFicheiros edge.CoreWebView2PermissionKind = 7

	descarregarWebView2 = "https://go.microsoft.com/fwlink/p/?LinkId=2124703"
)

// As ligações para fora abrem no browser da pessoa, não dentro da app.
const guiao = `addEventListener('click', e => {
  const a = e.target.closest?.('a[href]');
  if (!a || a.hasAttribute('download') || !/^https?:$/.test(a.protocol) || a.origin === location.origin) return;
  e.preventDefault();
  window.chrome.webview.postMessage('abrir:' + a.href);
}, true);`

var (
	user32   = windows.NewLazySystemDLL("user32.dll")
	gdi32    = windows.NewLazySystemDLL("gdi32.dll")
	shlwapi  = windows.NewLazySystemDLL("shlwapi.dll")
	kernel32 = windows.NewLazySystemDLL("kernel32.dll")

	pRegisterClassEx     = user32.NewProc("RegisterClassExW")
	pCreateWindowEx      = user32.NewProc("CreateWindowExW")
	pDefWindowProc       = user32.NewProc("DefWindowProcW")
	pDestroyWindow       = user32.NewProc("DestroyWindow")
	pPostQuitMessage     = user32.NewProc("PostQuitMessage")
	pGetMessage          = user32.NewProc("GetMessageW")
	pTranslateMessage    = user32.NewProc("TranslateMessage")
	pDispatchMessage     = user32.NewProc("DispatchMessageW")
	pShowWindow          = user32.NewProc("ShowWindow")
	pSetWindowPos        = user32.NewProc("SetWindowPos")
	pSetForegroundWindow = user32.NewProc("SetForegroundWindow")
	pIsIconic            = user32.NewProc("IsIconic")
	pFindWindow          = user32.NewProc("FindWindowW")
	pLoadIcon            = user32.NewProc("LoadIconW")
	pLoadCursor          = user32.NewProc("LoadCursorW")
	pGetDpiForWindow     = user32.NewProc("GetDpiForWindow")
	pGetDpiForSystem     = user32.NewProc("GetDpiForSystem")
	pSystemParameters    = user32.NewProc("SystemParametersInfoW")
	pCreateSolidBrush    = gdi32.NewProc("CreateSolidBrush")
	pSHCreateMemStream   = shlwapi.NewProc("SHCreateMemStream")
	pGetModuleHandle     = kernel32.NewProc("GetModuleHandleW")
)

const (
	wmDestroy    = 0x0002
	wmMove       = 0x0003
	wmSize       = 0x0005
	wmSetFocus   = 0x0007
	wmClose      = 0x0010
	wmDpiChanged = 0x02E0

	wsOverlappedWindow = 0x00CF0000
	swShow             = 5
	swRestore          = 9
	swpNoZOrder        = 0x0004
	swpNoActivate      = 0x0010
	spiGetWorkArea     = 0x0030
	idcArrow           = 32512
)

type retangulo struct{ Esq, Topo, Dir, Fundo int32 }

type classeJanela struct {
	Tamanho, Estilo     uint32
	Proc                uintptr
	ExtraClasse, ExtraJ int32
	Instancia           uintptr
	Icone, Cursor       uintptr
	Fundo               uintptr
	Menu, Nome          *uint16
	IconePequeno        uintptr
}

type mensagem struct {
	Janela  uintptr
	Tipo    uint32
	W, L    uintptr
	Tempo   uint32
	X, Y    int32
	Privado uint32
}

var (
	vista  *edge.Chromium
	pronta bool
)

func main() {
	runtime.LockOSThread()

	// Uma só janela: duas ao mesmo tempo podiam gravar por cima uma da outra.
	if _, err := windows.CreateMutex(nil, false, u16("Local\\MapaAstralApp")); err == windows.ERROR_ALREADY_EXISTS {
		mostrarJanelaAberta()
		return
	}

	versao, err := webviewloader.GetAvailableCoreWebView2BrowserVersionString("")
	if err != nil || versao == "" {
		r, _ := windows.MessageBox(0, u16("Falta o Microsoft Edge WebView2, um componente gratuito do Windows.\n\nQueres abrir a página da Microsoft para o instalar? Depois volta a abrir o Mapa astral."), u16(titulo), windows.MB_YESNO|windows.MB_ICONINFORMATION)
		if r == 6 { // Sim
			abrirFora(descarregarWebView2)
		}
		return
	}

	janela := criarJanela()
	vista = edge.NewChromium()
	vista.SetErrorCallback(func(err error) { falhar(err) })
	vista.DataPath = pastaDados()
	if porta := os.Getenv("MAPA_ASTRAL_DEPURAR"); porta != "" { // só para os testes automáticos
		vista.AdditionalBrowserArgs = []string{"--remote-debugging-port=" + porta}
	}
	vista.MessageCallback = func(texto string, _ *edge.ICoreWebView2, _ *edge.ICoreWebView2WebMessageReceivedEventArgs) {
		if u, ok := strings.CutPrefix(texto, "abrir:"); ok {
			abrirFora(u)
		}
	}
	vista.WebResourceRequestedCallback = responder
	vista.SetPermission(edge.CoreWebView2PermissionKindClipboardRead, edge.CoreWebView2PermissionStateAllow)
	// Guardar um segundo ficheiro sem o aviso, em inglês, de várias transferências.
	vista.SetPermission(permissaoVariosFicheiros, edge.CoreWebView2PermissionStateAllow)
	vista.Embed(janela)
	pronta = true

	if d, err := vista.GetSettings(); err == nil {
		d.PutIsStatusBarEnabled(false)
		d.PutAreDevToolsEnabled(false)
		n, _, _ := strings.Cut(versao, ".")
		d.PutUserAgent("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/" + n + ".0.0.0 Safari/537.36 Edg/" + n + ".0.0.0 MapaAstralApp/windows")
	}
	vista.SetBackgroundColour(0x1f, 0x3a, 0x93, 255)
	vista.Init(guiao)
	vista.AddWebResourceRequestedFilter(origem+"/*", edge.COREWEBVIEW2_WEB_RESOURCE_CONTEXT_ALL)
	aplicarEscala(janela)
	vista.Resize()
	vista.Navigate(origem + "/index.html")
	vista.Focus()

	var m mensagem
	for {
		r, _, _ := pGetMessage.Call(uintptr(unsafe.Pointer(&m)), 0, 0, 0)
		if int32(r) <= 0 {
			return
		}
		pTranslateMessage.Call(uintptr(unsafe.Pointer(&m)))
		pDispatchMessage.Call(uintptr(unsafe.Pointer(&m)))
	}
}

func criarJanela() uintptr {
	inst, _, _ := pGetModuleHandle.Call(0)
	icone, _, _ := pLoadIcon.Call(inst, 1)
	cursor, _, _ := pLoadCursor.Call(0, idcArrow)
	fundo, _, _ := pCreateSolidBrush.Call(0x00933a1f) // #1f3a93 em BGR
	c := classeJanela{Proc: windows.NewCallback(tratar), Instancia: inst, Icone: icone, IconePequeno: icone, Cursor: cursor, Fundo: fundo, Nome: u16(classe)}
	c.Tamanho = uint32(unsafe.Sizeof(c))
	if r, _, err := pRegisterClassEx.Call(uintptr(unsafe.Pointer(&c))); r == 0 {
		falhar(err)
	}

	// Ao centro, sem passar da área livre do ecrã.
	dpi, _, _ := pGetDpiForSystem.Call()
	var livre retangulo
	pSystemParameters.Call(spiGetWorkArea, 0, uintptr(unsafe.Pointer(&livre)), 0)
	larg := min(int32(1280*dpi/96), livre.Dir-livre.Esq)
	alt := min(int32(860*dpi/96), livre.Fundo-livre.Topo)
	x := livre.Esq + (livre.Dir-livre.Esq-larg)/2
	y := livre.Topo + (livre.Fundo-livre.Topo-alt)/2

	h, _, err := pCreateWindowEx.Call(0, uintptr(unsafe.Pointer(u16(classe))), uintptr(unsafe.Pointer(u16(titulo))), wsOverlappedWindow, uintptr(x), uintptr(y), uintptr(larg), uintptr(alt), 0, 0, inst, 0)
	if h == 0 {
		falhar(err)
	}
	pShowWindow.Call(h, swShow)
	return h
}

func tratar(h, msg, w, l uintptr) uintptr {
	switch msg {
	case wmSize:
		if pronta && w != 1 { // 1: minimizada
			vista.Resize()
		}
	case wmMove:
		if pronta {
			vista.NotifyParentWindowPositionChanged()
		}
	case wmSetFocus:
		if pronta {
			vista.Focus()
		}
	case wmDpiChanged:
		r := *(**retangulo)(unsafe.Pointer(&l))
		pSetWindowPos.Call(h, 0, uintptr(r.Esq), uintptr(r.Topo), uintptr(r.Dir-r.Esq), uintptr(r.Fundo-r.Topo), swpNoZOrder|swpNoActivate)
		if pronta {
			aplicarEscala(h)
			vista.Resize()
		}
		return 0
	case wmClose:
		if pronta {
			vista.ShuttingDown()
			pronta = false
		}
		pDestroyWindow.Call(h)
		return 0
	case wmDestroy:
		pPostQuitMessage.Call(0)
		return 0
	}
	r, _, _ := pDefWindowProc.Call(h, msg, w, l)
	return r
}

// A biblioteca desliga a escala automática do WebView2, por isso segue-se aqui
// a do ecrã onde a janela está.
func aplicarEscala(h uintptr) {
	dpi, _, _ := pGetDpiForWindow.Call(h)
	if c := vista.GetController().GetICoreWebView2Controller3(); c != nil && dpi > 0 {
		// Chamada direta: o PutRasterizationScale da biblioteca (v1.0.23) envia o
		// endereço do número em vez do número, e a app sai com metade do tamanho.
		c.Vtbl.PutRasterizationScale.Call(uintptr(unsafe.Pointer(c)), uintptr(math.Float64bits(float64(dpi)/96)))
	}
}

func responder(pedido *edge.ICoreWebView2WebResourceRequest, args *edge.ICoreWebView2WebResourceRequestedEventArgs) {
	endereco, err := pedido.GetUri()
	if err != nil {
		return
	}
	u, err := url.Parse(endereco)
	if err != nil || u.Scheme+"://"+u.Host != origem {
		return
	}
	nome := strings.TrimPrefix(path.Clean("/"+u.Path), "/")
	if nome == "" {
		nome = "index.html"
	}
	estado, razao, tipo := 200, "OK", tipoDe(nome)
	dados, err := fs.ReadFile(ficheiros, "web/"+nome)
	if err != nil {
		estado, razao, tipo, dados = 404, "Not Found", "text/plain", []byte("404")
	}
	r, err := vista.Environment().CreateWebResourceResponse(nil, estado, razao, "Content-Type: "+tipo+"\r\nCache-Control: no-store")
	if err != nil {
		return
	}
	defer r.Release()
	if len(dados) > 0 {
		s, _, _ := pSHCreateMemStream.Call(uintptr(unsafe.Pointer(&dados[0])), uintptr(len(dados)))
		if s == 0 {
			return
		}
		corrente := *(**edge.IStream)(unsafe.Pointer(&s))
		defer corrente.Release()
		if err := r.PutContent(corrente); err != nil {
			return
		}
	}
	args.PutResponse(r)
}

// Tipos fixos: os do registo do Windows podem estar errados, e um módulo com o
// tipo errado não corre.
func tipoDe(nome string) string {
	switch ext := path.Ext(nome); ext {
	case ".html":
		return "text/html; charset=utf-8"
	case ".js", ".mjs":
		return "text/javascript; charset=utf-8"
	case ".css":
		return "text/css; charset=utf-8"
	case ".json":
		return "application/json; charset=utf-8"
	case ".wasm":
		return "application/wasm"
	case ".woff2":
		return "font/woff2"
	case ".svg":
		return "image/svg+xml"
	case ".png":
		return "image/png"
	case ".csv", ".txt", "":
		return "text/plain; charset=utf-8"
	default:
		if t := mime.TypeByExtension(ext); t != "" {
			return t
		}
		return "application/octet-stream"
	}
}

func abrirFora(endereco string) {
	u, err := url.Parse(endereco)
	if err != nil || (u.Scheme != "https" && u.Scheme != "http") || u.Host == "" {
		return
	}
	windows.ShellExecute(0, u16("open"), u16(u.String()), nil, nil, windows.SW_SHOWNORMAL)
}

func mostrarJanelaAberta() {
	h, _, _ := pFindWindow.Call(uintptr(unsafe.Pointer(u16(classe))), 0)
	if h == 0 {
		return
	}
	if r, _, _ := pIsIconic.Call(h); r != 0 {
		pShowWindow.Call(h, swRestore)
	}
	pSetForegroundWindow.Call(h)
}

func pastaDados() string {
	base := os.Getenv("LOCALAPPDATA")
	if base == "" {
		var err error
		if base, err = os.UserCacheDir(); err != nil {
			falhar(err)
		}
	}
	return filepath.Join(base, pasta)
}

func falhar(err error) {
	windows.MessageBox(0, u16(fmt.Sprintf("A app não conseguiu abrir.\n\n%v", err)), u16(titulo), windows.MB_OK|windows.MB_ICONERROR)
	os.Exit(1)
}

func u16(s string) *uint16 {
	p, err := windows.UTF16PtrFromString(s)
	if err != nil {
		p, _ = windows.UTF16PtrFromString("")
	}
	return p
}
