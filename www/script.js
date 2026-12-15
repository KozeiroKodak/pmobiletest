// ============================================================
// PMOBILE
// ARQUIVO: script.js
// ============================================================
//
// OBJETIVO:
//
// Controlar a navegação visual do PMOBILE.
//
// ESTRUTURA:
//
// A Home reúne os cartões de acesso. A navegação alterna as telas internas.
//
// A tela Pesquisa utiliza uma interface unificada:
//
// Pesquisa
// └── Código / Referência / Descrição
//
// A lógica específica de:
//
// - Pesquisa de materiais
// - Importação
// - Conferência
// - Conferências
// - Divergências
// - Supabase
//
// continua nos arquivos responsáveis.
//
// ============================================================


// ============================================================
// LISTA DAS TELAS PRINCIPAIS DO SISTEMA
// ============================================================
//
// Estas são as telas controladas pela Home.
//
// As subtelas da Pesquisa NÃO entram nesta lista,
// porque pertencem internamente à tela #pesquisa.
//
// ============================================================

// ============================================================
// LISTA DOS ITENS DA HOME
// ============================================================
//
// Utilizada para remover o destaque visual antes de
// selecionar outro item.
//
// ============================================================

// ============================================================
// HISTÓRICO DE NAVEGAÇÃO DAS ABAS
// ============================================================
//
// Mantém a última aba principal para permitir retorno pelo:
// - tecla ESC do computador;
// - botão/gesto Voltar do Android.
//
// ============================================================

const historicoTelasSistema = [];

// O Nível 2 acessa apenas as quatro áreas autorizadas e as subtelas de Transportes.
const TELAS_NIVEL2_PMOBILE = new Set([
    "homeSistema",
    "pesquisa",
    "contagemManual",
    "transportes",
    "rastreio",
    "opcoesCotacoes",
    "cotacoesRegiao",
    "cotacoesDetalhe",
    "cotacoesImportadas",
    "cotacoesPesquisaImportadas",
    "reservas"
]);

function obterTelaSistemaAtual() {

    const telas =
        document.querySelectorAll(".tela-sistema");

    for (const tela of telas) {

        if (tela.style.display !== "none") {
            return tela.id;
        }

    }

    return null;

}

function fecharOverlayPecasObsoletasPmobile() {
    const frame = document.getElementById("pmPecasObsoletasFrame");
    if (!frame) return false;
    try { if (frame.contentWindow?.PMobileFecharSeletorFornecedor?.()) return true; } catch (_) {}
    frame.remove();
    document.getElementById("pmPecasObsoletas")?.focus();
    return true;
}

function voltarTelaAnteriorPmobile() {
    if (fecharOverlayPecasObsoletasPmobile()) return true;

    const telaAtual = obterTelaSistemaAtual();

    // O núcleo usa somente o contrato registrado pelos módulos.
    const moduloRetorno = window.PMobileModulos?.consumirRetorno(telaAtual);
    if (moduloRetorno) {
        if (moduloRetorno === "configuracoes" &&
            (telaAtual === "locais" || telaAtual === "divergencias")) {
            const posicao = historicoTelasSistema.lastIndexOf("configuracoes");
            if (posicao !== -1) historicoTelasSistema.splice(posicao, 1);
        }
        return true;
    }

    const anterior = historicoTelasSistema.pop();

    if (!anterior) {
        return false;
    }

    mostrarTelaSistema(anterior, null, true);
    return true;

}


const itensMenuSistema = [

    "menuPesquisa",

    "menuContagemManual",

    "menuConfiguracoes",
    "menuDadosLocais",
    "menuTransportes",
    "menuRMExpress"

];


// ============================================================
// FUNÇÃO: esconderTelasSistema()
// ============================================================
//
// OBJETIVO:
//
// Esconder todas as telas principais do sistema.
//
// A Home permanece visível.
//
// Esta função NÃO controla as subtelas internas da Pesquisa.
//
// ============================================================

function esconderTelasSistema() {

    // A navegação deve esconder TODAS as telas do sistema,
    // inclusive qualquer tela adicionada depois à interface.
    // Isso evita que uma tela anterior permaneça aberta
    // enquanto outra é exibida abaixo dela.

    document
        .querySelectorAll(".tela-sistema")
        .forEach(
            function(tela) {

                tela.style.display =
                    "none";

            }
        );

}


// ============================================================
// FUNÇÃO: limparMenuAtivo()
// ============================================================
//
// OBJETIVO:
//
// Remover o destaque visual de todos os itens da Home.
//
// Depois disso, mostrarTelaSistema() pode destacar
// somente o item correspondente à tela atual.
//
// ============================================================

function limparMenuAtivo() {

    itensMenuSistema.forEach(

        function(idItem) {

            const item =
                document.getElementById(
                    idItem
                );


            if (item) {

                item.classList.remove(
                    "ativo"
                );

            }

        }

    );

}


// ============================================================
// FUNÇÃO: mostrarTelaSistema()
// ============================================================
//
// OBJETIVO:
//
// Trocar a tela principal exibida no PMOBILE.
//
// PARÂMETROS:
//
// idTela
//     ID da tela que será exibida.
//
// idMenu
//     ID do item da Home que deverá ficar destacado.
//
// FUNCIONAMENTO:
//
// 1. Esconde todas as telas principais.
// 2. Remove os destaques da Home.
// 3. Mostra a tela solicitada.
// 4. Destaca o item correspondente da Home.
//
// ============================================================

function mostrarTelaSistema(
    idTela,
    idMenu,
    restaurandoHistorico = false
) {

    // Bloqueio central para impedir acesso direto ou por histórico a áreas restritas.
    if (window.usuarioPmobileAtual?.nivel === "NIVEL2" &&
        !TELAS_NIVEL2_PMOBILE.has(idTela)) {
        return false;
    }

    const atual = obterTelaSistemaAtual();

    if (
        !restaurandoHistorico &&
        atual &&
        atual !== idTela &&
        atual !== "homeSistema"
    ) {

        historicoTelasSistema.push(atual);

        // Evita crescimento indefinido em navegações repetidas.
        if (historicoTelasSistema.length > 30) {
            historicoTelasSistema.shift();
        }

    }

    esconderTelasSistema();

    limparMenuAtivo();


    // ========================================================
    // MOSTRAR TELA
    // ========================================================

    const tela =
        document.getElementById(
            idTela
        );


    if (tela) {

        tela.style.display =
            "block";

    }

    // A Home usa a área útil sem somar padding do body à barra fixa.
    // Desativa o ajuste ao entrar em qualquer outra aba.
    document.body?.classList?.toggle("pmobile-home-ativa", idTela === "homeSistema");
    if (idTela === "homeSistema") window.scrollTo?.(0, 0);

    // ========================================================
    // DESTACAR ITEM DA HOME
    // ========================================================

    if (idMenu) {

        const itemMenu =
            document.getElementById(
                idMenu
            );


        if (itemMenu) {

            itemMenu.classList.add(
                "ativo"
            );

        }

    }

    window.dispatchEvent(new Event('pmobile:tela-alterada'));
}


// ============================================================
// TELA INICIAL
// ============================================================
//
// FUNÇÃO:
//     abrirSistema()
//
// OBJETIVO:
//
// Sair da tela inicial e entrar na aplicação.
//
// A aplicação exibe a Home após autenticar o usuário.
//
// ============================================================

// Estado visual separado da autenticação: nunca avançar sem clicar em Iniciar.
let pmobileInicioEmAndamento = false;
let pmobileSessaoOffline = false;
let pmobileSessaoVerificando = true;

function atualizarBoasVindasPmobile() {
    const usuario = window.usuarioPmobileAtual;
    const autenticado = !!(usuario && usuario.usuario && window.credencialPmobileAtual);
    const nome = document.getElementById("inicioUsuarioNome");
    const situacao = document.getElementById("inicioUsuarioStatus");
    const trocar = document.getElementById("inicioTrocarUsuario");
    const avatar = document.getElementById("inicioPerfilAvatar");
    if (nome) nome.textContent = autenticado ? (usuario.nome || usuario.usuario) : (pmobileSessaoVerificando ? "Verificando sessão..." : "Nenhum usuário conectado");
    if (situacao) situacao.textContent = !autenticado ? (pmobileSessaoVerificando ? "Restaurando seu acesso..." : "Toque em Iniciar para fazer login.")
        : (pmobileSessaoOffline || !navigator.onLine) ? "Sessão restaurada offline" : "Sessão autenticada";
    if (trocar) trocar.hidden = !autenticado;
    if (avatar) {
        avatar.disabled = !autenticado;
        avatar.title = autenticado ? "Ver ou alterar minha foto" : "Entre para configurar seu perfil";
    }
}

function mostrarBoasVindasPmobile() {
    const inicio=document.getElementById("inicio");
    const login=document.getElementById("loginPmobile");
    const criarSenha=document.getElementById("criarSenhaPmobile");
    const aplicacao=document.getElementById("aplicacao");
    if(inicio)inicio.style.display=""; // mantém flex de inicio.css
    if(login)login.style.display="none";
    if(criarSenha)criarSenha.style.display="none";
    if(aplicacao)aplicacao.style.display="none";
    document.body?.classList?.remove("pmobile-home-ativa");
    atualizarBoasVindasPmobile();
    // Identidade pronta: o editor e o avatar podem atualizar sem abrir abas.
    window.dispatchEvent(new Event("pmobile:sessao-alterada"));
}

function abrirLoginPmobile() {
    const inicio=document.getElementById("inicio");
    const login=document.getElementById("loginPmobile");
    const aplicacao=document.getElementById("aplicacao");
    if(inicio)inicio.style.display="none";
    if(aplicacao)aplicacao.style.display="none";
    document.body?.classList?.remove("pmobile-home-ativa");
    if(login)login.style.display="block";
    const usuario=document.getElementById("loginUsuario");
    if(usuario)setTimeout(()=>usuario.focus(),0);
}

function abrirAplicacaoAutenticadaPmobile() {
    if(!window.usuarioPmobileAtual?.usuario||!window.credencialPmobileAtual)return false;
    const inicio=document.getElementById("inicio");
    const login=document.getElementById("loginPmobile");
    const aplicacao=document.getElementById("aplicacao");
    if(inicio)inicio.style.display="none";
    if(login)login.style.display="none";
    if(aplicacao)aplicacao.style.display="block";
    atualizarVisibilidadeConfiguracoes();
    mostrarTelaSistema("homeSistema",null);
    if(typeof iniciarInventarioLocalPmobile==="function")setTimeout(iniciarInventarioLocalPmobile,0);
    return true;
}

async function abrirSistema() {
    if(pmobileInicioEmAndamento)return;
    pmobileInicioEmAndamento=true;
    try {
        if(abrirAplicacaoAutenticadaPmobile())return;
        const salvo=await obterLoginPmobileSalvo();
        if(salvo){
            await tentarRestaurarLoginPmobile();
            if(abrirAplicacaoAutenticadaPmobile())return;
        }
        abrirLoginPmobile();
    } finally { pmobileInicioEmAndamento=false; }
}

function trocarUsuarioPmobile() {
    sairPmobile();
    abrirLoginPmobile();
}

// ============================================================
// LOGIN — SENHA / PRIMEIRO ACESSO
// ============================================================
//
// No primeiro acesso, basta informar o usuário aprovado.
// O banco verifica internamente se existe uma ativação pendente
// (token de aprovação ainda válido e nenhuma senha criada).
//
// Depois que a senha existe, o login normal usa usuário + senha.
//
// ============================================================

let usuarioPmobileAtual = null;
let credencialPmobileAtual = null;
let tokenPmobileCadastroSenha = null;


function voltarInicio() {

    const inicio = document.getElementById("inicio");
    const login = document.getElementById("loginPmobile");

    if (login) {
        login.style.display = "none";
    }

    if (inicio) {
        // Restaurar o display:flex definido em inicio.css. 'block' quebra
        // a centralização do título e botão ao voltar da tela de login.
        inicio.style.display = "";
    }

}


function sairPmobile() {

    document.body?.classList?.remove("pmobile-home-ativa");
    usuarioPmobileAtual = null;
    credencialPmobileAtual = null;
    window.credencialPmobileAtual = null;
    window.usuarioPmobileAtual = null;

    limparLoginPmobileSalvo();

    const checkbox = document.getElementById("loginManterLogin");
    if (checkbox) {
        checkbox.checked = false;
    }

    const aplicacao = document.getElementById("aplicacao");
    const login = document.getElementById("loginPmobile");
    const inicio = document.getElementById("inicio");
    const campoUsuario = document.getElementById("loginUsuario");
    const campoSenha = document.getElementById("loginSenha");
    const status = document.getElementById("loginStatus");

    if (aplicacao) {
        aplicacao.style.display = "none";
    }

    if (login) {
        login.style.display = "none";
    }

    if (inicio) {
        inicio.style.display = "";
    }

    if (campoSenha) {
        campoSenha.value = "";
    }

    usuarioPmobileCadastroSenha = null;
    tokenPmobileCadastroSenha = null;
    limparCredenciaisAdminVisiveis();
    const criarSenha = document.getElementById("criarSenhaPmobile");
    if (criarSenha) {
        criarSenha.style.display = "none";
    }

    if (campoUsuario) {
        campoUsuario.value = "";
        // Foco aplicado apenas ao exibir login.
    }

    if (status) {
        status.textContent = "";
        status.classList.remove("erro");
    }

    pmobileSessaoOffline=false;
    atualizarVisibilidadeConfiguracoes();
    mostrarBoasVindasPmobile();

}


function sanitizarCampoUsuarioPmobile(campo) {

    if (!campo) {
        return;
    }

    const valorAnterior = campo.value;

    campo.value = valorAnterior.replace(
        /[^A-Za-z0-9._-]/g,
        ""
    );

}

// ============================================================
// SESSÃO PERSISTENTE LOCAL — INDEXEDDB
// ============================================================
//
// O login mantido não depende de localStorage.
// A sessão é armazenada em uma base local persistente,
// apropriada para o web layer do PMOBILE.
//
// ============================================================

const PMOBILE_IDB_NOME = "PMOBILE_LOCAL";
const PMOBILE_IDB_VERSAO = 2;
const PMOBILE_IDB_STORE = "sessao";
const PMOBILE_IDB_STORE_CONTAGENS_MANUAIS = "contagensManuais";
const PMOBILE_IDB_CHAVE_LOGIN = "login";


function abrirBancoLocalPmobile() {

    return new Promise(function(resolve, reject) {

        if (!window.indexedDB) {
            reject(new Error("IndexedDB indisponível neste dispositivo."));
            return;
        }

        const requisicao =
            window.indexedDB.open(
                PMOBILE_IDB_NOME,
                PMOBILE_IDB_VERSAO
            );

        requisicao.onupgradeneeded = function(evento) {

            const banco = evento.target.result;

            if (!banco.objectStoreNames.contains(PMOBILE_IDB_STORE)) {
                banco.createObjectStore(PMOBILE_IDB_STORE);
            }

            if (!banco.objectStoreNames.contains(PMOBILE_IDB_STORE_CONTAGENS_MANUAIS)) {
                banco.createObjectStore(PMOBILE_IDB_STORE_CONTAGENS_MANUAIS, {
                    keyPath: "id"
                });
            }

        };

        requisicao.onsuccess = function() {
            resolve(requisicao.result);
        };

        requisicao.onerror = function() {
            reject(requisicao.error || new Error("Não foi possível abrir o armazenamento local."));
        };

    });

}


async function salvarLoginPmobile(usuario, senha, dadosUsuario) {

    try {

        const banco =
            await abrirBancoLocalPmobile();

        await new Promise(function(resolve, reject) {

            const transacao =
                banco.transaction(
                    PMOBILE_IDB_STORE,
                    "readwrite"
                );

            const loja =
                transacao.objectStore(
                    PMOBILE_IDB_STORE
                );

            loja.put(
                {
                    usuario: usuario,
                    senha: senha,
                    dadosUsuario: dadosUsuario,
                    salvoEm: new Date().toISOString()
                },
                PMOBILE_IDB_CHAVE_LOGIN
            );

            transacao.oncomplete = resolve;
            transacao.onerror = function() {
                reject(
                    transacao.error ||
                    new Error("Não foi possível salvar a sessão.")
                );
            };
            transacao.onabort = function() {
                reject(
                    transacao.error ||
                    new Error("A gravação da sessão foi cancelada.")
                );
            };

        });

        banco.close();

    } catch (erro) {

        console.warn(
            "⚠️ Não foi possível salvar o login local:",
            erro
        );

    }

}


async function limparLoginPmobileSalvo() {

    try {

        const banco =
            await abrirBancoLocalPmobile();

        await new Promise(function(resolve, reject) {

            const transacao =
                banco.transaction(
                    PMOBILE_IDB_STORE,
                    "readwrite"
                );

            const loja =
                transacao.objectStore(
                    PMOBILE_IDB_STORE
                );

            loja.delete(
                PMOBILE_IDB_CHAVE_LOGIN
            );

            transacao.oncomplete = resolve;
            transacao.onerror = function() {
                reject(
                    transacao.error ||
                    new Error("Não foi possível remover a sessão.")
                );
            };
            transacao.onabort = function() {
                reject(
                    transacao.error ||
                    new Error("A remoção da sessão foi cancelada.")
                );
            };

        });

        banco.close();

    } catch (erro) {

        console.warn(
            "⚠️ Não foi possível remover o login salvo:",
            erro
        );

    }

}


async function obterLoginPmobileSalvo() {

    try {

        const banco =
            await abrirBancoLocalPmobile();

        const dados =
            await new Promise(function(resolve, reject) {

                const transacao =
                    banco.transaction(
                        PMOBILE_IDB_STORE,
                        "readonly"
                    );

                const loja =
                    transacao.objectStore(
                        PMOBILE_IDB_STORE
                    );

                const requisicao =
                    loja.get(
                        PMOBILE_IDB_CHAVE_LOGIN
                    );

                requisicao.onsuccess = function() {
                    resolve(requisicao.result || null);
                };

                requisicao.onerror = function() {
                    reject(
                        requisicao.error ||
                        new Error("Não foi possível ler a sessão.")
                    );
                };

            });

        banco.close();

        if (
            !dados ||
            !dados.usuario ||
            !dados.senha ||
            !dados.dadosUsuario
        ) {
            return null;
        }

        return dados;

    } catch (erro) {

        console.warn(
            "⚠️ Login local indisponível:",
            erro
        );

        return null;

    }

}


function restaurarSessaoPmobile(dadosUsuario, senha, opcoes = {}) {
    usuarioPmobileAtual=dadosUsuario;
    window.usuarioPmobileAtual=dadosUsuario;
    credencialPmobileAtual=senha;
    window.credencialPmobileAtual=senha;
    pmobileSessaoOffline=opcoes.offline===true;
    atualizarVisibilidadeConfiguracoes();
    // Restaurar a identidade não autoriza abrir a Home.
    mostrarBoasVindasPmobile();
}


async function executarRestauracaoLoginPmobile() {

    const checkbox = document.getElementById("loginManterLogin");
    const salvo = await obterLoginPmobileSalvo();

    if (checkbox) {
        checkbox.checked = !!salvo;
    }

    if (!salvo) {
        return;
    }

    if (!navigator.onLine) {
        restaurarSessaoPmobile(salvo.dadosUsuario, salvo.senha, {offline:true});
        console.log("📴 PMOBILE iniciou offline com login mantido.");
        return;
    }

    if (!window.clienteSupabase) {
        restaurarSessaoPmobile(salvo.dadosUsuario, salvo.senha, {offline:true});
        console.log("📴 Supabase indisponível; mantendo sessão salva.");
        return;
    }

    try {

        const resultado = await window.clienteSupabase.rpc(
            "autenticar_usuario",
            {
                p_usuario: salvo.usuario,
                p_credencial: salvo.senha
            }
        );

        if (resultado.error) {
            throw resultado.error;
        }

        const usuarioValidado =
            Array.isArray(resultado.data)
                ? resultado.data[0]
                : resultado.data;

        if (!usuarioValidado || usuarioValidado.precisa_criar_senha) {
            limparLoginPmobileSalvo();
            mostrarStatusLogin(
                "A sessão salva não é mais válida. Entre novamente.",
                true
            );
            return;
        }

        restaurarSessaoPmobile(usuarioValidado, salvo.senha);
        await salvarLoginPmobile(salvo.usuario, salvo.senha, usuarioValidado);

        console.log("✅ Login mantido e validado pelo servidor.");

    } catch (erro) {

        console.warn(
            "⚠️ Não foi possível validar o login salvo. Mantendo sessão offline:",
            erro
        );

        restaurarSessaoPmobile(salvo.dadosUsuario, salvo.senha, {offline:true});

    }

}


let pmobileRestauracaoPendente = null;
async function tentarRestaurarLoginPmobile() {
    // Evita duas requisições concorrentes reabrirem as boas-vindas após Iniciar.
    if (pmobileRestauracaoPendente) return pmobileRestauracaoPendente;
    const atual=executarRestauracaoLoginPmobile();
    pmobileRestauracaoPendente=atual;
    try {
        return await atual;
    } finally {
        if(pmobileRestauracaoPendente===atual)pmobileRestauracaoPendente=null;
        pmobileSessaoVerificando=false;
        atualizarBoasVindasPmobile();
    }
}

function abrirCriacaoSenha(usuario, dadosUsuario, credencial) {

    usuarioPmobileCadastroSenha = usuario;
    tokenPmobileCadastroSenha = credencial || null;

    const login = document.getElementById("loginPmobile");
    const criarSenha = document.getElementById("criarSenhaPmobile");
    const status = document.getElementById("criarSenhaStatus");
    const senha = document.getElementById("criarSenha");
    const confirmar = document.getElementById("confirmarSenha");

    if (login) {
        login.style.display = "none";
    }

    if (criarSenha) {
        criarSenha.style.display = "block";
    }

    if (status) {
        status.textContent = "";
        status.classList.remove("erro");
    }

    if (senha) senha.value = "";
    if (confirmar) confirmar.value = "";

    const nome = document.getElementById("criarSenhaNome");
    if (nome && dadosUsuario && dadosUsuario.nome) {
        nome.textContent = dadosUsuario.nome;
    }

    if (senha) {
        setTimeout(function() {
            senha.focus();
        }, 0);
    }

}


function voltarLoginCriacaoSenha() {

    usuarioPmobileCadastroSenha = null;
    tokenPmobileCadastroSenha = null;
    const criarSenha = document.getElementById("criarSenhaPmobile");
    const login = document.getElementById("loginPmobile");

    if (criarSenha) {
        criarSenha.style.display = "none";
    }

    if (login) {
        login.style.display = "block";
    }

}


function mostrarStatusCriarSenha(mensagem, erro = false) {

    const status = document.getElementById("criarSenhaStatus");

    if (!status) {
        return;
    }

    status.textContent = mensagem;
    status.classList.toggle("erro", erro);

}


async function criarSenhaPmobile(event) {

    if (event) {
        event.preventDefault();
    }

    const campoSenha = document.getElementById("criarSenha");
    const campoConfirmar = document.getElementById("confirmarSenha");

    const senha = campoSenha ? campoSenha.value : "";
    const confirmar = campoConfirmar ? campoConfirmar.value : "";

    if (!usuarioPmobileCadastroSenha) {
        voltarLoginCriacaoSenha();
        mostrarStatusLogin(
            "A ativação deste usuário não está mais disponível.",
            true
        );
        return;
    }

    if (!senha || !confirmar) {
        mostrarStatusCriarSenha(
            "Digite e confirme a senha.",
            true
        );
        return;
    }

    if (senha.length < 8) {
        mostrarStatusCriarSenha(
            "A senha deve ter pelo menos 8 caracteres.",
            true
        );
        return;
    }

    if (senha !== confirmar) {
        mostrarStatusCriarSenha(
            "As senhas não coincidem.",
            true
        );
        return;
    }

    if (!window.clienteSupabase) {
        mostrarStatusCriarSenha(
            "Não foi possível conectar ao servidor.",
            true
        );
        return;
    }

    mostrarStatusCriarSenha("Criando senha...");

    try {

        const chave = localStorage.getItem(chavePrimeiroAcesso(usuarioPmobileCadastroSenha));
        const peloAparelho = chave && chave === tokenPmobileCadastroSenha;
        const { data, error } = peloAparelho
            ? await window.clienteSupabase.rpc("pmobile_primeiro_acesso", {
                p_usuario: usuarioPmobileCadastroSenha,
                p_chave: chave,
                p_senha: senha
            })
            : await window.clienteSupabase.rpc(
                "criar_senha_usuario",
                {
                    p_usuario: usuarioPmobileCadastroSenha,
                    p_senha: senha,
                    p_credencial: tokenPmobileCadastroSenha
                }
            );

        if (error) {
            console.error("❌ Erro ao criar senha:", error);
            mostrarStatusCriarSenha(
                error.message || "Não foi possível criar a senha.",
                true
            );
            return;
        }

        const usuarioCriado =
            Array.isArray(data)
                ? data[0]
                : data;

        if (!usuarioCriado) {
            mostrarStatusCriarSenha(
                "Não foi possível concluir a criação da senha.",
                true
            );
            return;
        }

        const manterLogin =
            document.getElementById("loginManterLogin");

        usuarioPmobileAtual = usuarioCriado;
        window.usuarioPmobileAtual = usuarioCriado;
        // A senha recém-criada passa a ser a credencial administrativa da sessão.
        // Sem isso, o usuário ADMIN conseguiria entrar no app, mas as operações
        // administrativas seriam bloqueadas por credencial ausente.
        credencialPmobileAtual = senha;
        window.credencialPmobileAtual = senha;

        if (manterLogin && manterLogin.checked) {
            await salvarLoginPmobile(
                usuarioCriado.usuario,
                senha,
                usuarioCriado
            );
        } else {
            limparLoginPmobileSalvo();
        }

        usuarioPmobileCadastroSenha = null;
        tokenPmobileCadastroSenha = null;

        atualizarVisibilidadeConfiguracoes();

        restaurarSessaoPmobile(
            usuarioCriado,
            senha
        );

        console.log(
            "✅ Senha criada e usuário ativado:",
            {
                id: usuarioCriado.id,
                usuario: usuarioCriado.usuario,
                nivel: usuarioCriado.nivel
            }
        );

    } catch (erro) {

        console.error(
            "❌ Falha inesperada ao criar senha:",
            erro
        );

        mostrarStatusCriarSenha(
            "Erro ao criar a senha. Tente novamente.",
            true
        );

    }

}


function alternarCampoSenha(idCampo, botao) {

    const campo = document.getElementById(idCampo);

    if (!campo) {
        return;
    }

    const mostrar = campo.type === "password";

    campo.type = mostrar ? "text" : "password";

    if (botao) {
        botao.textContent = mostrar ? "Ocultar" : "Mostrar";
    }

}


function alternarSenhaLogin() {

    const senha = document.getElementById("loginSenha");
    const botao = document.querySelector(".login-mostrar-senha");

    if (!senha) {
        return;
    }

    const mostrar = senha.type === "password";

    senha.type = mostrar ? "text" : "password";

    if (botao) {
        botao.textContent = mostrar ? "Ocultar" : "Mostrar";
    }

}


function mostrarStatusLogin(mensagem, erro = false) {

    const status = document.getElementById("loginStatus");

    if (!status) {
        return;
    }

    status.textContent = mensagem;
    status.classList.toggle("erro", erro);

}


function chavePrimeiroAcesso(usuario) {
    return "pmobile:primeiro-acesso:" + usuario.trim().toLowerCase();
}

async function entrarInterface(event) {

    if (event) {
        event.preventDefault();
    }

    const campoUsuario =
        document.getElementById("loginUsuario");

    const campoSenha =
        document.getElementById("loginSenha");

    const usuario =
        campoUsuario
            ? campoUsuario.value.trim()
            : "";

    // Usuário: somente letras, números, ponto, hífen e sublinhado.
    // Impede caracteres inválidos de chegarem à autenticação ou ao login salvo.
    if (usuario && !/^[A-Za-z0-9._-]+$/.test(usuario)) {
        mostrarStatusLogin(
            "Usuário contém caracteres inválidos.",
            true
        );

        if (campoUsuario) {
            campoUsuario.focus();
        }

        return;
    }

    const senha =
        campoSenha
            ? campoSenha.value
            : "";

    if (!usuario) {
        mostrarStatusLogin(
            "Informe o usuário.",
            true
        );
        return;
    }

    if (!window.clienteSupabase) {
        mostrarStatusLogin(
            "Não foi possível conectar ao servidor.",
            true
        );
        return;
    }

    mostrarStatusLogin("Validando acesso...");

    try {

        if (!senha) {
            const chave = localStorage.getItem(chavePrimeiroAcesso(usuario));
            if (!chave) {
                mostrarStatusLogin("Informe senha, senha provisória ou token de ativação se você já tiver uma credencial. Para criar a primeira senha, use o aparelho do cadastro.", true);
                return;
            }
            const { data, error } = await window.clienteSupabase.rpc("pmobile_primeiro_acesso", {
                p_usuario: usuario,
                p_chave: chave
            });
            if (error || !data?.[0]) {
                mostrarStatusLogin("Aguarde a aprovação ou verifique se a conta já tem senha.", true);
                return;
            }
            abrirCriacaoSenha(data[0].usuario, data[0], chave);
            return;
        }

        // Login normal: usuário + senha.
        const {
            data,
            error
        } =
            await window.clienteSupabase.rpc(
                "autenticar_usuario",
                {
                    p_usuario: usuario,
                    p_credencial: senha
                }
            );

        if (error) {
            console.error(
                "❌ Erro na autenticação:",
                error
            );

            mostrarStatusLogin(
                "Não foi possível validar o acesso.",
                true
            );
            return;
        }

        const usuarioAutenticado =
            Array.isArray(data)
                ? data[0]
                : data;

        if (!usuarioAutenticado) {
            mostrarStatusLogin(
                "Usuário ou senha inválidos.",
                true
            );

            if (campoSenha) {
                campoSenha.value = "";
                campoSenha.focus();
            }

            return;
        }

        if (usuarioAutenticado.precisa_criar_senha) {
            abrirCriacaoSenha(usuarioAutenticado.usuario, usuarioAutenticado, senha);
            mostrarStatusCriarSenha("Acesso provisório validado. Defina a senha definitiva.");
            if (campoSenha) campoSenha.value = "";
            return;
        }

        usuarioPmobileAtual = usuarioAutenticado;
        window.usuarioPmobileAtual = usuarioAutenticado;
        credencialPmobileAtual = senha;
        window.credencialPmobileAtual = senha;

        const manterLogin =
            document.getElementById("loginManterLogin");

        if (manterLogin && manterLogin.checked) {
            await salvarLoginPmobile(
                usuario,
                senha,
                usuarioAutenticado
            );
        } else {
            limparLoginPmobileSalvo();
        }

        atualizarVisibilidadeConfiguracoes();

        console.log(
            "✅ Usuário autenticado:",
            {
                id: usuarioAutenticado.id,
                usuario: usuarioAutenticado.usuario,
                nivel: usuarioAutenticado.nivel
            }
        );

        pmobileSessaoOffline=false;
        mostrarBoasVindasPmobile();

    } catch (erro) {

        console.error(
            "❌ Falha inesperada no login:",
            erro
        );

        mostrarStatusLogin(
            "Erro ao entrar no PMOBILE. Tente novamente.",
            true
        );

    }

}


function avisoLoginTeste() {

    mostrarStatusLogin(
        "A recuperação da senha será feita pelo administrador."
    );

}


// ============================================================
// SOLICITAÇÃO DE NOVO USUÁRIO
// ============================================================

function abrirSolicitacaoCadastro() {

    const modal = document.getElementById("modalSolicitacaoCadastro");
    const status = document.getElementById("cadastroStatus");

    if (modal) {
        modal.style.display = "flex";
    }

    if (status) {
        status.textContent = "";
        status.classList.remove("erro");
    }

    const nome = document.getElementById("cadastroNome");
    if (nome) {
        setTimeout(function() {
            nome.focus();
        }, 0);
    }

}


function fecharSolicitacaoCadastro() {

    const modal = document.getElementById("modalSolicitacaoCadastro");

    if (modal) {
        modal.style.display = "none";
    }

}


function mostrarStatusCadastro(mensagem, erro = false) {

    const status = document.getElementById("cadastroStatus");

    if (!status) {
        return;
    }

    status.textContent = mensagem;
    status.classList.toggle("erro", erro);

}


async function enviarSolicitacaoCadastro(event) {

    if (event) {
        event.preventDefault();
    }

    const campoNome = document.getElementById("cadastroNome");
    const campoUsuario = document.getElementById("cadastroUsuario");

    const nome = campoNome ? campoNome.value.trim() : "";
    const usuario = campoUsuario ? campoUsuario.value.trim() : "";

    if (!nome || !usuario) {
        mostrarStatusCadastro("Informe o nome e o usuário desejado.", true);
        return;
    }

    if (!window.clienteSupabase) {
        mostrarStatusCadastro("Não foi possível conectar ao servidor.", true);
        return;
    }

    mostrarStatusCadastro("Enviando solicitação...");

    try {

        const chaveLocal = chavePrimeiroAcesso(usuario);
        const chave = localStorage.getItem(chaveLocal) ||
            Array.from(crypto.getRandomValues(new Uint8Array(32)), byte => byte.toString(16).padStart(2, "0")).join("");
        localStorage.setItem(chaveLocal, chave);
        const { data, error } = await window.clienteSupabase.rpc(
            "pmobile_solicitar_cadastro",
            {
                p_nome: nome,
                p_usuario: usuario,
                p_chave: chave
            }
        );

        if (error) {
            console.error("❌ Erro na solicitação de cadastro:", error);
            mostrarStatusCadastro(
                error.message || "Não foi possível enviar a solicitação.",
                true
            );
            return;
        }

        if (data == null) {
            mostrarStatusCadastro("Não foi possível registrar a solicitação.", true);
            return;
        }

        mostrarStatusCadastro(
            "Solicitação enviada. Aguarde a aprovação do administrador."
        );

        if (campoNome) {
            campoNome.value = "";
        }

        if (campoUsuario) {
            campoUsuario.value = "";
        }

    } catch (erro) {

        console.error("❌ Falha na solicitação de cadastro:", erro);
        mostrarStatusCadastro(
            "Erro ao enviar a solicitação. Tente novamente.",
            true
        );

    }

}


// ============================================================
// PESQUISA
// ============================================================
//
// FUNÇÃO:
//     abrirPesquisa()
//
// OBJETIVO:
//
// Abrir o módulo Pesquisa através da Home.
//
// Sempre que o usuário clicar em:
//
//     Pesquisar material
//
// a tela volta para o menu interno contendo:
//
// - Código
// - Descrição
// - Referência
//
// Nenhum resultado anterior é apagado.
//
// ============================================================

function abrirPesquisa() {

    if (!window.usuarioPmobileAtual || !["ADMIN", "NIVEL2"].includes(window.usuarioPmobileAtual.nivel)) {
        alert("Acesso negado.");
        return;
    }

    mostrarTelaSistema(
        "pesquisa",
        "menuPesquisa"
    );

    const campo = document.getElementById("campoPesquisaMaterial");

    if (campo) {
        campo.focus();
    }

}


// ============================================================
// VOLTAR PARA HOME
// ============================================================
//
// FUNÇÃO:
//     voltarMenu()
//
// Mantida por compatibilidade com versões anteriores
// do PMOBILE.
// ============================================================

function voltarMenu() {

    historicoTelasSistema.length = 0;

    mostrarTelaSistema(
        "homeSistema",
        null,
        true
    );

}


// ============================================================
// CONTAGEM MANUAL
// ============================================================

function abrirContagemManual() {

    if (!window.usuarioPmobileAtual || !["ADMIN", "NIVEL2"].includes(window.usuarioPmobileAtual.nivel)) {
        alert("Acesso negado.");
        return;
    }

    mostrarTelaSistema(
        "contagemManual",
        "menuContagemManual"
    );

    if (typeof exibirContagensManuais === "function") {
        exibirContagensManuais();
    }

    const campo = document.getElementById("campoContagemManual");
    if (campo) {
        campo.focus();
    }

}


// ============================================================
// CONFERÊNCIA
// ============================================================
//
// FUNÇÃO:
//     abrirConferencia()
//
// Abre a tela de conferência e destaca o item correspondente
// na Home.
//
// ============================================================
// CONFERÊNCIAS REALIZADAS
// ============================================================
//
// FUNÇÃO:
//     abrirConferencias()
//
// Abre a tela de conferências realizadas.
//
// Caso exibirConferencias() esteja disponível, os dados
// são atualizados ao abrir a tela.
//
// ============================================================

function abrirConferencias() {

    if (!window.usuarioPmobileAtual || window.usuarioPmobileAtual.nivel !== "ADMIN") {
        alert("Acesso administrativo negado.");
        return;
    }

    mostrarTelaSistema(
        "conferencias", "menuConfiguracoes"
    );


    if (
        typeof exibirConferencias ===
        "function"
    ) {

        exibirConferencias();

    }

}


// ============================================================
// VOLTAR DAS CONFERÊNCIAS
// ============================================================

function voltarMenuConferencias() {

    mostrarTelaSistema(
        "homeSistema",
        null
    );

}


// ============================================================
// DIVERGÊNCIAS
// ============================================================
//
// FUNÇÃO:
//     abrirDivergencias()
//
// Abre a tela de divergências.
//
// Caso exibirDivergencias() esteja disponível, os dados
// são atualizados ao abrir a tela.
//
// ============================================================

function abrirDivergencias() {

    if (
        !window.usuarioPmobileAtual ||
        window.usuarioPmobileAtual.nivel !== "ADMIN"
    ) {

        alert(
            "Acesso administrativo negado."
        );

        return;

    }

    mostrarTelaSistema(
        "divergencias",
        null
    );


    if (
        typeof exibirDivergencias ===
        "function"
    ) {

        exibirDivergencias();

    }

}


// ============================================================
// VOLTAR DAS DIVERGÊNCIAS
// ============================================================

function voltarMenuDivergencias() {
    if (voltarTelaAnteriorPmobile()) return;
    voltarMenu();
}


// ============================================================
// IMPORTAÇÃO
// ============================================================
//
// FUNÇÃO:
//     abrirImportacao()
//
// OBJETIVO:
//
// Abrir a tela de importação.
//
// Também verifica se a biblioteca SheetJS já está disponível.
//
// Caso não esteja, tenta carregar:
//
//     xlsx.full.min.js
//
// ============================================================

function abrirImportacao() {

    if (!window.usuarioPmobileAtual || window.usuarioPmobileAtual.nivel !== "ADMIN") {
        alert("Acesso administrativo negado.");
        return;
    }

    mostrarTelaSistema(
        "importacao", "menuConfiguracoes"
    );


    // ========================================================
    // VERIFICAR SE XLSX JÁ ESTÁ CARREGADO
    // ========================================================

    if (window.XLSX) {

        return;

    }


    // ========================================================
    // CARREGAR BIBLIOTECA LOCAL
    // ========================================================

    const script =
        document.createElement(
            "script"
        );


    script.src =
        "xlsx.full.min.js";


    // ========================================================
    // CARREGAMENTO CONCLUÍDO
    // ========================================================

    script.onload =
        function() {

            console.log(
                "SheetJS carregado com sucesso."
            );

        };


    // ========================================================
    // ERRO NO CARREGAMENTO
    // ========================================================

    script.onerror =
        function() {

            const resultado =
                document.getElementById(
                    "resultadoImportacao"
                );


            if (resultado) {

                resultado.innerHTML =
                    "<p>❌ Não foi possível carregar a biblioteca Excel.</p>";

            }

        };


    // ========================================================
    // ADICIONAR SCRIPT À PÁGINA
    // ========================================================

    document.body.appendChild(
        script
    );

}


// ============================================================
// VOLTAR DA IMPORTAÇÃO
// ============================================================

function voltarMenuImportacao() {

    mostrarTelaSistema(
        "homeSistema",
        null
    );

}


// ============================================================
// CONFIGURAÇÕES
// ============================================================
//
// FUNÇÃO:
//     abrirConfiguracoes()
//
// Abre a tela Configurações.
//
// ============================================================

function atualizarVisibilidadeConfiguracoes() {

    const usuario = window.usuarioPmobileAtual;
    const nivel = usuario ? usuario.nivel : null;
    const isAdmin = nivel === "ADMIN";
    const isNivel2 = nivel === "NIVEL2";

    const regras = {
        menuSair: !!usuario,
        menuConfiguracoes: isAdmin,
        menuTransportes: isAdmin || isNivel2,
        menuRMExpress: ["ADMIN","RMADMIN","RMMOTORISTAS"].includes(nivel),
        menuDadosLocais: isAdmin,
        menuReservas: isAdmin || isNivel2,
        menuPesquisa: isAdmin || isNivel2,
        menuContagemManual: isAdmin || isNivel2,
        menuDivergencias: isAdmin
    };

    Object.keys(regras).forEach(function(id) {
        const botao = document.getElementById(id);
        if (botao) botao.style.display = regras[id] ? "" : "none";
    });

    // Lista positiva: cartões novos não podem aparecer para o Nível 2 por engano.
    if (isNivel2) {
        const menusPermitidos = new Set([
            "menuPesquisa", "menuContagemManual",
            "menuTransportes", "menuReservas", "menuSair"
        ]);
        document.querySelectorAll("#homeSistema .home-app-card").forEach(function(botao) {
            if (!menusPermitidos.has(botao.id)) botao.style.display = "none";
        });
    }

    window.dispatchEvent(new Event('pmobile:sessao-alterada'));

}


function abrirConfiguracoes() {

    mostrarTelaSistema(
        "configuracoes",
        "menuConfiguracoes"
    );

    const admin = document.getElementById("painelConfiguracoesAdmin");
    const manutencao = document.getElementById("painelConfiguracoesManutencao");
    const usuarios = document.getElementById("painelGerenciamentoUsuarios");
    const reset = document.getElementById("painelGerenciamentoReset");
    const conta = document.getElementById("painelConfiguracoesUsuario");
    const arquivos = document.getElementById("painelArquivosTeste");
    const resumo = document.getElementById("resumoContaPmobile");
    const usuario = window.usuarioPmobileAtual;
    const isAdmin = usuario && usuario.nivel === "ADMIN";

    if (admin) admin.style.display = isAdmin ? "block" : "none";
    if (manutencao) manutencao.style.display = "none";
    if (usuarios) usuarios.style.display = "none";
    if (reset) reset.style.display = "none";
    if (conta) conta.style.display = "block";
    if (arquivos) arquivos.style.display = "none";

    if (resumo) {
        resumo.innerHTML = usuario
            ? "<strong>" + (usuario.nome || usuario.usuario) + "</strong><br>Usuário: " + usuario.usuario + "<br>Nível: " + usuario.nivel
            : "Nenhum usuário autenticado.";
    }

    if (typeof window.mostrarInicioConfiguracoes === "function") {
        window.mostrarInicioConfiguracoes();
    }

}


function abrirManutencaoBanco() {

    if (!window.usuarioPmobileAtual || window.usuarioPmobileAtual.nivel !== "ADMIN") {
        alert("Acesso administrativo negado.");
        return;
    }

    const manutencao = document.getElementById("painelConfiguracoesManutencao");
    const arquivos = document.getElementById("painelArquivosTeste");
    if (arquivos) arquivos.style.display = "none";
    if (manutencao) manutencao.style.display = "block";

}


async function abrirGerenciamentoUsuarios() {

    if (!window.usuarioPmobileAtual || window.usuarioPmobileAtual.nivel !== "ADMIN" || !credencialPmobileAtual) {
        alert("Acesso administrativo negado.");
        return;
    }

    const painel = document.getElementById("painelGerenciamentoUsuarios");
    const manutencao = document.getElementById("painelConfiguracoesManutencao");
    const admin = document.getElementById("painelConfiguracoesAdmin");
    const conta = document.getElementById("painelConfiguracoesUsuario");
    const lista = document.getElementById("listaSolicitacoesCadastro");

    if (admin) admin.style.display = "none";
    if (manutencao) manutencao.style.display = "none";
    if (conta) conta.style.display = "none";
    if (painel) painel.style.display = "block";
    mostrarFiltroSolicitacoes("cadastro");

    if (!lista) return;

    lista.innerHTML = "<div class=\"solicitacao-carregando\">Carregando solicitações...</div>";

    try {
        const { data, error } = await window.clienteSupabase.rpc("listar_solicitacoes_cadastro", {
            p_admin_usuario: window.usuarioPmobileAtual.usuario,
            p_admin_credencial: credencialPmobileAtual
        });

        if (error) throw error;

        const solicitacoes = Array.isArray(data) ? data : [];
        const pendentes = solicitacoes.filter(function(s) {
            return s.status === "PENDENTE";
        });

        const contador = document.getElementById("contadorSolicitacoesCadastro");
        if (contador) contador.textContent = String(pendentes.length);

        if (!pendentes.length) {
            lista.innerHTML =
                '<div class="solicitacao-vazia">' +
                    '<span class="solicitacao-vazia-icone">✓</span>' +
                    '<strong>Nenhuma solicitação pendente</strong>' +
                    '<p>Quando alguém solicitar um cadastro, ele aparecerá aqui.</p>' +
                '</div>';
            return;
        }

        lista.innerHTML = pendentes.map(function(solicitacao) {
            const nome = escapeHtmlPmobile(solicitacao.nome);
            const usuario = escapeHtmlPmobile(solicitacao.usuario);
            const dataSolicitacao = formatarDataSolicitacaoPmobile(solicitacao.solicitado_em);
            const inicial = escapeHtmlPmobile(
                String(solicitacao.nome || solicitacao.usuario || "?").trim().charAt(0).toUpperCase()
            );

            return '<article class="solicitacao-facebook-card">' +
                '<div class="solicitacao-facebook-corpo">' +
                    '<div class="solicitacao-avatar" aria-hidden="true">' + inicial + '</div>' +
                    '<div class="solicitacao-dados">' +
                        '<strong>' + nome + '</strong>' +
                        '<span>@' + usuario + '</span>' +
                        '<small>Solicitou acesso ao PMOBILE · ' + dataSolicitacao + '</small>' +
                    '</div>' +
                '</div>' +
                '<div class="solicitacao-facebook-nivel">' +
                    '<label>Nível de acesso</label>' +
                    '<div class="seletor-nivel-usuario-wrapper">' +
                        '<select id="nivelSolicitacao_' + solicitacao.id + '" class="seletor-nivel-usuario-nativo" aria-hidden="true" tabindex="-1">' +
                            '<option value="NIVEL2">Nível 2</option>' +
                            '<option value="ADMIN">Administrativo</option>' +
                            '<option value="RMADMIN">RMAdmin</option>' +
                            '<option value="RMMOTORISTAS">RMMotoristas</option>' +
                        '</select>' +
                        '<button type="button" class="seletor-nivel-usuario" id="botaoNivelSolicitacao_' + solicitacao.id + '" onclick="alternarSeletorNivelUsuario(' + solicitacao.id + ')" aria-haspopup="listbox" aria-expanded="false">Nível 2</button>' +
                        '<div id="menuNivelSolicitacao_' + solicitacao.id + '" class="menu-nivel-usuario" role="listbox">' +
                            '<button type="button" onclick="selecionarNivelUsuario(' + solicitacao.id + ', \'NIVEL2\')">Nível 2 — Pesquisa, Contagem manual, Transportes e Reservas</button>' +
                            '<button type="button" onclick="selecionarNivelUsuario(' + solicitacao.id + ', \'ADMIN\')">Administrativo — acesso total</button>' +
                            '<button type="button" onclick="selecionarNivelUsuario(' + solicitacao.id + ', \'RMADMIN\')">RMAdmin — gestão do RMExpress</button>' +
                            '<button type="button" onclick="selecionarNivelUsuario(' + solicitacao.id + ', \'RMMOTORISTAS\')">RMMotoristas — entregas e roteiro</button>' +
                        '</div>' +
                    '</div>' +
                '</div>' +
                '<div class="solicitacao-facebook-acoes">' +
                    '<button type="button" class="botao-aprovar-solicitacao" onclick="aprovarCadastroUsuario(' + solicitacao.id + ')">Aprovar</button>' +
                    '<button type="button" class="botao-recusar-solicitacao" onclick="recusarCadastroUsuario(' + solicitacao.id + ')">Recusar</button>' +
                '</div>' +
            '</article>';
        }).join("");

    } catch (erro) {
        console.error("Erro ao listar solicitações:", erro);
        lista.innerHTML =
            '<div class="solicitacao-vazia solicitacao-vazia-erro">' +
                '<span class="solicitacao-vazia-icone">!</span>' +
                '<strong>Não foi possível carregar</strong>' +
                '<p>Tente novamente em alguns instantes.</p>' +
            '</div>';
    }

}


function fecharGerenciamentoUsuarios() {

    const painel = document.getElementById("painelGerenciamentoUsuarios");
    const admin = document.getElementById("painelConfiguracoesAdmin");
    const conta = document.getElementById("painelConfiguracoesUsuario");

    if (painel) painel.style.display = "none";
    if (admin) admin.style.display = "block";
    if (conta) conta.style.display = "block";

}


function mostrarFiltroSolicitacoes(tipo) {

    const cadastro = document.getElementById("listaSolicitacoesCadastro");
    const reset = document.getElementById("listaSolicitacoesReset");
    const filtroCadastro = document.getElementById("filtroSolicitacoesCadastro");
    const filtroReset = document.getElementById("filtroSolicitacoesReset");

    const ehCadastro = tipo === "cadastro";

    if (cadastro) cadastro.style.display = ehCadastro ? "block" : "none";
    if (reset) reset.style.display = ehCadastro ? "none" : "block";

    if (filtroCadastro) filtroCadastro.classList.toggle("ativo", ehCadastro);
    if (filtroReset) filtroReset.classList.toggle("ativo", !ehCadastro);

}


function formatarDataSolicitacaoPmobile(valor) {

    if (!valor) return "agora";

    const data = new Date(valor);

    if (Number.isNaN(data.getTime())) {
        return String(valor);
    }

    return data.toLocaleString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });

}

const NIVEIS_APROVACAO_PMOBILE = [
    {
        value: "NIVEL2",
        label: "Nível 2 — Pesquisa, Contagem manual, Transportes e Reservas"
    },
    {
        value: "ADMIN",
        label: "Administrativo — acesso total"
    },
    {
        value: "RMADMIN",
        label: "RMAdmin — gestão do RMExpress"
    },
    {
        value: "RMMOTORISTAS",
        label: "RMMotoristas — entregas e roteiro"
    }
];

function obterLabelNivelAprovacaoPmobile(nivel) {
    const opcao = NIVEIS_APROVACAO_PMOBILE.find(function(item) {
        return item.value === nivel;
    });

    return opcao ? opcao.label : nivel;
}

function alternarSeletorNivelUsuario(solicitacaoId) {
    const seletor = document.getElementById("nivelSolicitacao_" + solicitacaoId);
    const botao = document.getElementById("botaoNivelSolicitacao_" + solicitacaoId);

    if (!seletor || !botao || typeof abrirPopupEscolha !== "function") return;

    abrirPopupEscolha({
        titulo: "Nível de acesso",
        opcoes: NIVEIS_APROVACAO_PMOBILE.map(function(opcao) {
            return {
                value: opcao.value,
                label: opcao.label,
                selected: seletor.value === opcao.value
            };
        }),
        aoEscolher: function(nivel) {
            selecionarNivelUsuario(solicitacaoId, nivel);
        }
    });

    botao.setAttribute("aria-expanded", "true");
}

function selecionarNivelUsuario(solicitacaoId, nivel) {
    const seletor = document.getElementById("nivelSolicitacao_" + solicitacaoId);
    const botao = document.getElementById("botaoNivelSolicitacao_" + solicitacaoId);

    if (!seletor || !botao) return;

    const nivelValido = NIVEIS_APROVACAO_PMOBILE.some(function(opcao) {
        return opcao.value === nivel;
    });

    if (!nivelValido) return;

    seletor.value = nivel;
    botao.textContent = obterLabelNivelAprovacaoPmobile(nivel).split(" — ")[0];

    botao.setAttribute("aria-expanded", "false");
}

async function aprovarCadastroUsuario(solicitacaoId) {

    if (!window.usuarioPmobileAtual || window.usuarioPmobileAtual.nivel !== "ADMIN" || !credencialPmobileAtual) return;

    const seletor = document.getElementById("nivelSolicitacao_" + solicitacaoId);
    const nivel = seletor ? seletor.value : "NIVEL2";

    if (!NIVEIS_APROVACAO_PMOBILE.some(function(opcao) { return opcao.value === nivel; })) {
        alert("Selecione um nível de acesso válido.");
        return;
    }

    if (!confirm("Aprovar este usuário como " + obterLabelNivelAprovacaoPmobile(nivel) + "?")) return;

    try {
        const { data, error } = await window.clienteSupabase.rpc("aprovar_solicitacao_cadastro", {
            p_admin_usuario: window.usuarioPmobileAtual.usuario,
            p_admin_credencial: credencialPmobileAtual,
            p_solicitacao_id: solicitacaoId,
            p_nivel: nivel
        });

        if (error) throw error;

        const usuarioCriado = Array.isArray(data) ? data[0] : data;
        if (!usuarioCriado) throw new Error("O servidor não retornou o novo usuário.");

        alert("Usuário aprovado!\n\nNível: " + usuarioCriado.nivel +
            "\n\nToken de primeiro acesso (copie agora):\n" + usuarioCriado.token +
            "\n\nO usuário informa apenas o nome de usuário no aparelho do cadastro e define a senha definitiva.");

        await abrirGerenciamentoUsuarios();

    } catch (erro) {
        console.error("Erro ao aprovar usuário:", erro);
        alert(erro.message || "Não foi possível aprovar o usuário.");
    }

}


async function recusarCadastroUsuario(solicitacaoId) {

    if (!window.usuarioPmobileAtual || window.usuarioPmobileAtual.nivel !== "ADMIN" || !credencialPmobileAtual) return;
    if (!confirm("Recusar esta solicitação de cadastro?")) return;

    try {
        const { error } = await window.clienteSupabase.rpc("recusar_solicitacao_cadastro", {
            p_admin_usuario: window.usuarioPmobileAtual.usuario,
            p_admin_credencial: credencialPmobileAtual,
            p_solicitacao_id: solicitacaoId,
            p_motivo: "Recusada pelo administrador"
        });

        if (error) throw error;
        await abrirGerenciamentoUsuarios();

    } catch (erro) {
        console.error("Erro ao recusar usuário:", erro);
        alert(erro.message || "Não foi possível recusar a solicitação.");
    }

}


function escapeHtmlPmobile(valor) {
    return String(valor == null ? "" : valor)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}


function limparCredenciaisAdminVisiveis() {
    const box = document.getElementById("credenciaisGeradasAdmin");
    const token = document.getElementById("credenciaisTokenAdmin");
    const senha = document.getElementById("credenciaisSenhaAdmin");
    const nome = document.getElementById("credenciaisIdentidadeAdmin");
    if (box) box.hidden = true;
    if (token) token.value = "";
    if (senha) senha.value = "";
    if (nome) nome.textContent = "";
}

function formatarUltimoAcessoPmobile(valor) {
    if (!valor) return "Último acesso: não registrado";
    const data = new Date(valor);
    if (!Number.isFinite(data.getTime())) return "Último acesso: não registrado";
    return "Último acesso: " + data.toLocaleString("pt-BR", {
        timeZone: "America/Sao_Paulo",
        day: "2-digit", month: "2-digit", year: "numeric",
        hour: "2-digit", minute: "2-digit", hour12: false
    });
}

async function carregarListaCredenciaisAdmin() {
    if (window.usuarioPmobileAtual?.nivel !== "ADMIN" || !credencialPmobileAtual) return;
    const lista = document.getElementById("listaCredenciaisAdmin");
    if (!lista) return;
    lista.textContent = "Consultando usuários...";
    try {
        const {data,error} = await window.clienteSupabase.rpc("pmobile_admin_listar_credenciais_v2",{
            p_admin_usuario: window.usuarioPmobileAtual.usuario,
            p_admin_credencial: credencialPmobileAtual
        });
        if (error) throw error;
        if (window.usuarioPmobileAtual?.nivel !== "ADMIN") return;
        lista.replaceChildren();
        for (const u of (Array.isArray(data)?data:[])) {
            const card = document.createElement("article");
            card.className = "credenciais-admin-item";
            const dados = document.createElement("div");
            dados.className = "credenciais-admin-info";
            const titulo = document.createElement("strong");
            titulo.textContent = u.nome || u.usuario;
            const login = document.createElement("span");
            login.textContent = "@" + u.usuario + " · " + u.nivel;
            const situacao = document.createElement("small");
            situacao.textContent = !u.ativo ? "Conta inativa" :
              (u.senha_provisoria ? "Primeira senha pendente de troca" :
              (u.senha_definida ? "Senha definitiva cadastrada" : "Aguardando ativação")) +
              " · Token " + (u.token_pendente?"ativo (valor oculto)":"consumido ou inexistente");
            const ultima = document.createElement("small");
            ultima.textContent = u.senha_criada_em ?
              "Senha cadastrada em " + new Date(u.senha_criada_em).toLocaleString("pt-BR"):
              "Senha ainda não cadastrada";
            const acesso = document.createElement("small");
            acesso.textContent = formatarUltimoAcessoPmobile(u.ultimo_acesso_em);
            dados.append(titulo,login,situacao,ultima,acesso);
            card.append(dados);
            if (u.ativo && u.nivel !== "ADMIN") {
                const emitir = document.createElement("button");
                emitir.type = "button";
                emitir.className = "botao-aba credenciais-admin-gerar";
                emitir.textContent = "Gerar token e primeira senha";
                emitir.addEventListener("click",function(){gerarCredenciaisProvisoriasAdmin(u.id,u.usuario);});
                card.append(emitir);
            }
            lista.append(card);
        }
        if (!lista.children.length) lista.textContent = "Nenhum usuário cadastrado.";
    } catch(erro) {
        lista.textContent = "Consulta indisponível: " + (erro.message||"Tente novamente.");
    }
}

async function abrirSolicitacoesResetToken() {
    if (window.usuarioPmobileAtual?.nivel !== "ADMIN" ||
        !credencialPmobileAtual || !window.clienteSupabase) {
        alert("Acesso administrativo negado.");
        return;
    }
    const painel = document.getElementById("painelRecuperacaoCredenciais");
    if (painel) painel.style.display = "block";
    limparCredenciaisAdminVisiveis();
    await carregarListaCredenciaisAdmin();
}

async function gerarCredenciaisProvisoriasAdmin(id,usuario) {
    if (window.usuarioPmobileAtual?.nivel !== "ADMIN" || !credencialPmobileAtual) return;
    if (!confirm("Gerar novo token e primeira senha para @" + usuario +
        "? A senha e o token anteriores deixarão de funcionar imediatamente.")) return;
    const botoes = document.querySelectorAll("#listaCredenciaisAdmin button");
    botoes.forEach(function(b){b.disabled=true;});
    limparCredenciaisAdminVisiveis();
    try {
        const {data,error} = await window.clienteSupabase.rpc("pmobile_admin_gerar_credenciais",{
            p_admin_usuario: window.usuarioPmobileAtual.usuario,
            p_admin_credencial: credencialPmobileAtual,
            p_usuario_id: Number(id)
        });
        if (error) throw error;
        if (window.usuarioPmobileAtual?.nivel !== "ADMIN") return;
        const segredo = Array.isArray(data)?data[0]:data;
        if (!segredo?.token || !segredo?.primeira_senha) throw Error("Resposta incompleta.");
        document.getElementById("credenciaisIdentidadeAdmin").textContent = segredo.nome + " · @" + segredo.usuario;
        document.getElementById("credenciaisTokenAdmin").value = segredo.token;
        document.getElementById("credenciaisSenhaAdmin").value = segredo.primeira_senha;
        document.getElementById("credenciaisGeradasAdmin").hidden = false;
        await carregarListaCredenciaisAdmin();
    } catch(erro) {
        alert("Falha ao gerar credenciais: " + (erro.message || "Tente novamente."));
        botoes.forEach(function(b){b.disabled=false;});
    }
}

async function copiarCredencialAdmin(tipo) {
    if (window.usuarioPmobileAtual?.nivel !== "ADMIN") return;
    const input = document.getElementById(tipo==="token"?"credenciaisTokenAdmin":"credenciaisSenhaAdmin");
    if (!input?.value) return;
    try {
        if (!navigator.clipboard?.writeText) throw Error("Clipboard indisponível");
        await navigator.clipboard.writeText(input.value);
    } catch {
        input.focus();input.select();
        alert("Selecione e copie o valor mostrado.");
    }
}

// ============================================================
// VOLTAR DAS CONFIGURAÇÕES
// ============================================================

function voltarMenuConfiguracoes() {

    // Primeiro retorna um nível, inclusive dentro das Configurações.
    if (voltarTelaAnteriorPmobile()) return;
    voltarMenu();

}


// ============================================================
// MODAL DE ZERAMENTO DO INVENTÁRIO
// ============================================================


// ============================================================
// FUNÇÃO: abrirModalZerarInventario()
// ============================================================
//
// Mostra o modal de confirmação do zeramento.
//
// ============================================================

function abrirModalZerarInventario() {

    const modal =
        document.getElementById(
            "modalZerarInventario"
        );


    if (modal) {

        modal.style.display =
            "flex";

    }

}


// ============================================================
// FUNÇÃO: fecharModalZerarInventario()
// ============================================================
//
// Fecha o modal sem alterar os dados.
//
// ============================================================

function fecharModalZerarInventario() {

    const modal =
        document.getElementById(
            "modalZerarInventario"
        );


    if (modal) {

        modal.style.display =
            "none";

    }

}


// ============================================================
// FUNÇÃO: confirmarZeramento()
// ============================================================
//
// PARÂMETRO:
//
// apagarConferencias
//
//     true
//         Apaga também as conferências.
//
//     false
//         Mantém as conferências.
//
// OBJETIVO:
//
// Executar o processo já existente de zeramento do
// inventário.
//
// Esta rotina foi preservada nesta alteração.
//
// ============================================================

async function confirmarZeramento(
    apagarConferencias
) {

    try {

        // ====================================================
        // FECHAR MODAL
        // ====================================================

        fecharModalZerarInventario();


        // ====================================================
        // LIMPAR INVENTÁRIO
        // ====================================================

        await limparMateriais();


        // ====================================================
        // LIMPAR MATERIAIS DA MEMÓRIA
        // ====================================================

        materiais = [];


        // ====================================================
        // MARCAR INVENTÁRIO COMO ZERADO
        // ====================================================

        marcarInventarioZerado();


        // ====================================================
        // LIMPAR CONFERÊNCIAS OPCIONALMENTE
        // ====================================================

        if (
            apagarConferencias ===
            true
        ) {

            conferencias = [];


            localStorage.removeItem(
                "pmobile_conferencias"
            );

        }


        // ====================================================
        // LOCALIZAR ÁREA DE RESULTADO
        // ====================================================

        const resultado =
            document.getElementById(
                "resultadoImportacao"
            );


        if (!resultado) {

            return;

        }


        // ====================================================
        // INVENTÁRIO + CONFERÊNCIAS APAGADOS
        // ====================================================

        if (
            apagarConferencias ===
            true
        ) {

            resultado.innerHTML =
                "<p>✅ Inventário e conferências foram apagados com sucesso.</p>";

        }


        // ====================================================
        // SOMENTE INVENTÁRIO APAGADO
        // ====================================================

        else {

            resultado.innerHTML =
                "<p>✅ Inventário apagado com sucesso. As conferências foram mantidas.</p>";

        }


    } catch (erro) {

        // ====================================================
        // ERRO
        // ====================================================

        console.error(
            "Erro ao zerar o inventário:",
            erro
        );


        const resultado =
            document.getElementById(
                "resultadoImportacao"
            );


        if (resultado) {

            resultado.innerHTML =
                "<p>❌ Não foi possível zerar o inventário.</p>";

        }

    }

}


// ============================================================
// BOTÃO VOLTAR DO ANDROID
// ============================================================
//
// O PMOBILE usa navegação visual por telas, sem histórico
// de navegador. Por isso o botão físico/gestual do Android
// precisa ser tratado pelo plugin App do Capacitor.
//
// Ordem:
// 1. Subtela da Pesquisa -> menu da Pesquisa.
// 2. Qualquer módulo -> Home.
// 3. Home -> fecha o aplicativo.
//
// IMPORTANTE:
// Este listener é carregado no web layer para funcionar
// também quando o arquivo for atualizado via OTA.
// ============================================================

(function configurarBotaoVoltarAndroid() {

    const capacitor =
        window.Capacitor;

    const app =
        capacitor &&
        capacitor.Plugins &&
        capacitor.Plugins.App;

    if (
        !app ||
        typeof app.addListener !== "function"
    ) {

        return;

    }

    app.addListener(
        "backButton",
        function() {

            const aplicacao =
                document.getElementById(
                    "aplicacao"
                );

            const inicio =
                document.getElementById(
                    "inicio"
                );

            // Fora da aplicação: não interfere.
            if (
                !aplicacao ||
                aplicacao.style.display === "none"
            ) {

                return;

            }

            // Detalhes de Locais Vazios -> retorna para Locais.
            const detalhesLocaisVazios = document.getElementById("detalhesLocaisVazios");
            if (detalhesLocaisVazios && detalhesLocaisVazios.style.display !== "none") {
                if (typeof fecharDetalhesLocaisVazios === "function") {
                    fecharDetalhesLocaisVazios();
                }
                return;
            }

            // Primeiro tenta retornar para a aba principal anterior.
            // Isso mantém o mesmo comportamento esperado da tecla ESC
            // no computador.
            if (voltarTelaAnteriorPmobile()) {
                return;
            }

            // Sem histórico, qualquer módulo principal retorna para Home.
            const home =
                document.getElementById(
                    "homeSistema"
                );

            if (
                home &&
                home.style.display === "block"
            ) {

                if (
                    typeof app.exitApp ===
                    "function"
                ) {

                    app.exitApp();

                }

                return;

            }

            voltarMenu();

        }
    );

})();


// ============================================================
// FIM - CONTROLE DE NAVEGAÇÃO DO PMOBILE
// ============================================================

// ============================================================
// RESTAURAÇÃO AUTOMÁTICA DO LOGIN
// ============================================================
//
// Executada depois que todo o web layer foi carregado.
// O IndexedDB permanece mesmo após:
//
// - fechar o aplicativo;
// - reiniciar o aparelho;
// - ficar sem internet;
// - receber uma nova OTA.
//
// ============================================================

function configurarValidacaoCampoUsuarioPmobile() {

    const campoUsuario =
        document.getElementById("loginUsuario");

    if (!campoUsuario || campoUsuario.dataset.pmobileUsuarioSanitizado === "true") {
        return;
    }

    campoUsuario.dataset.pmobileUsuarioSanitizado = "true";

    campoUsuario.addEventListener(
        "input",
        function() {
            sanitizarCampoUsuarioPmobile(campoUsuario);
        }
    );

    sanitizarCampoUsuarioPmobile(campoUsuario);

}

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        function() {
            configurarValidacaoCampoUsuarioPmobile();
            obterLoginPmobileSalvo().then(function(salvo) {
                const checkbox = document.getElementById("loginManterLogin");
                if (checkbox) checkbox.checked = !!salvo;
            });
        }
    );

} else {

    configurarValidacaoCampoUsuarioPmobile();
    obterLoginPmobileSalvo().then(function(salvo) {
        const checkbox = document.getElementById("loginManterLogin");
        if (checkbox) checkbox.checked = !!salvo;
    });

}


// ============================================================
// ATUALIZAÇÃO OTA MANUAL
// ============================================================

function procurarAtualizacoesOta() {
    window.PMobileAtualizacoes?.executar("procurarAtualizacoes");
    // APKs anteriores ainda podem descobrir o novo APK pelo OTA web.
    window.PMobileAtualizacoes?.verificarManifestoApkCompatibilidade();
}

// Central de atualizações: usa a ponte nativa quando disponível e mantém
// compatibilidade com APKs anteriores. Não grava inventário ou dados de sessão.
(function configurarAtualizacoes() {
    "use strict";
    let ultimo = "", estado = {}, ciclos = 0, bootConfirmado = false, primeiraPintura = false;
    const $ = id => document.getElementById(id);
    const ocupados = ["checking", "downloading", "verifying", "preparing", "applying"];

    // A central conserva o OTA web e apresenta um canal Android independente.
    let versaoNativaCompatibilidade = null;
    function renderizarNativa(dados) {
        const painel = $('otaNativeCard');
        if (!painel) return;
        const nativa = dados || versaoNativaCompatibilidade;
        const status = nativa?.state || 'idle';
        painel.hidden = !['checking','available','downloading','ready','error'].includes(status);
        if (painel.hidden) return;
        $('otaNativeStatus').textContent = nativa.message || 'Atualização do aplicativo Android';
        $('otaNativeVersao').textContent = nativa.availableVersion || '—';
        const suportaNativo = !!(window.PMOBILE_OTA && typeof window.PMOBILE_OTA.baixarAtualizacaoNativa === 'function');
        $('otaNativeBaixar').hidden = !suportaNativo || status !== 'available';
        $('otaNativeInstalar').hidden = !suportaNativo || status !== 'ready';
        $('otaNativeLink').hidden = suportaNativo || status !== 'available' || !nativa.url;
        if (!$('otaNativeLink').hidden) $('otaNativeLink').href = nativa.url;
        $('otaNativeProgress').hidden = status !== 'downloading';
        if (status === 'downloading') $('otaNativeProgress').textContent =
            Number.isFinite(Number(nativa.percent)) && nativa.percent >= 0
                ? 'Download: ' + nativa.percent + '%' : 'Baixando APK…';
        $('otaNativeHelp').textContent = suportaNativo
            ? 'O Android solicitará sua autorização para instalar o APK assinado. Seus dados serão preservados.'
            : 'Esta versão ainda usa o instalador anterior. Abra o APK assinado pelo navegador e confirme a atualização Android. Não desinstale o PMobile.';
    }
    async function verificarManifestoApkCompatibilidade() {
        const ponte = window.PMOBILE_OTA;
        if (!ponte || typeof ponte.obterEstado !== 'function' ||
            typeof ponte.baixarAtualizacaoNativa === 'function' || typeof fetch !== 'function') return;
        try {
            const resposta = await fetch('https://kozeirokodak.github.io/pmobiletest/ota/native-manifest.json?t=' +
                Date.now(), {cache:'no-store'});
            if (!resposta.ok) throw new Error('Manifesto indisponível');
            const dados = await resposta.json(), release = dados.release;
            const versaoAtual = String(estado.nativeVersion || '0');
            const comparar = v => String(v || '0').split('.').map(n => Number(n) || 0);
            const maior = (a,b) => {
                const x = comparar(a), y = comparar(b);
                for (let i=0;i<Math.max(x.length,y.length);i++) {
                    if ((x[i]||0) !== (y[i]||0)) return (x[i]||0) > (y[i]||0);
                }
                return false;
            };
            if (dados.schemaVersion !== 1 || dados.packageName !== 'com.pmobile.app' ||
                !release || !Number.isInteger(release.versionCode) ||
                typeof release.versionName !== 'string' ||
                !maior(release.versionName, versaoAtual) ||
                !/^https:\/\/github\.com\/KozeiroKodak\/pmobiletest\/releases\/download\/pmobile-native-[^/]+\/[^/]+\.apk$/.test(release.url || '')) {
                versaoNativaCompatibilidade = null; renderizarNativa(null); return;
            }
            versaoNativaCompatibilidade = {
                state:'available', message:'Nova versão Android disponível pelo OTA.',
                availableVersion:release.versionName, url:release.url
            };
            renderizarNativa(null);
        } catch (erro) {
            // Falhas de rede no canal APK não interrompem atualizações web.
            console.warn('OTA Android ainda não disponível:', erro?.message || erro);
        }
    }
    window.baixarAtualizacaoNativaOta = () => {
        const ponte = window.PMOBILE_OTA;
        if (typeof ponte?.baixarAtualizacaoNativa === 'function') ponte.baixarAtualizacaoNativa();
    };
    window.instalarAtualizacaoNativaOta = () => {
        const ponte = window.PMOBILE_OTA;
        if (typeof ponte?.instalarAtualizacaoNativa === 'function') ponte.instalarAtualizacaoNativa();
    };

    const titulos = {idle:"Pronto para verificar",checking:"Procurando novidades",available:"Tem novidade para você",updated:"Você está em dia",downloading:"Atualização a caminho",verifying:"Conferindo os arquivos",preparing:"Quase pronto",ready:"Pronto para aplicar",applying:"Até já!",error:"Vamos tentar novamente?",incompatible:"Atualize o aplicativo",legacy:"Seu aplicativo usa o atualizador anterior",unsupported:"Disponível no aplicativo Android"};
    const formatarBytes = n => Number.isFinite(Number(n)) && Number(n) >= 0 ? (n / 1048576).toLocaleString("pt-BR", {maximumFractionDigits:1}) + " MB" : "";
    function renderizar(dados) {
        if (!$('otaPainel')) return;
        estado = dados || {};
        const status = estado.state || "idle", ocupado = ocupados.includes(status);
        $('otaPainel').dataset.estado = status;
        $('otaEstadoTitulo').textContent = titulos[status] || titulos.idle;
        $('otaMensagem').textContent = estado.message || "Consulte as atualizações disponíveis para seu PMobile.";
        $('otaAtual').textContent = estado.currentVersion || "—";
        $('otaDisponivel').textContent = estado.availableVersion || (status === "updated" ? estado.currentVersion : "—") || "—";
        $('otaNativa').textContent = estado.nativeVersion || "—";
        renderizarNativa(estado.nativeUpdate);
        $('otaSelo').textContent = status === "ready" ? "Download concluído" : status === "updated" ? "Tudo atualizado" : status === "available" ? "Nova versão disponível" : "PMobile sempre em dia";
        $('otaVerificar').hidden = ["available", "ready"].includes(status);
        $('otaVerificar').disabled = ocupado || status === "unsupported";
        $('otaVerificar').textContent = ocupado ? "Aguarde…" : status === "error" ? "Tentar novamente" : "Verificar atualizações";
        $('otaBaixar').hidden = status !== "available";
        $('otaAplicar').hidden = status !== "ready";
        $('otaProgresso').hidden = !ocupado && status !== "ready";
        $('otaEtapa').textContent = ({checking:"Verificando",downloading:"Baixando",verifying:"Conferindo integridade",preparing:"Preparando arquivos",ready:"Download concluído",applying:"Aplicando"})[status] || "Preparando";
        const percentual = Number(estado.percent);
        if (Number.isFinite(percentual) && percentual >= 0) {
            $('otaBarra').value = Math.min(100, percentual);
            $('otaPorcentagem').textContent = Math.min(100, percentual) + "%";
        } else { $('otaBarra').removeAttribute("value"); $('otaPorcentagem').textContent = ""; }
        $('otaBytes').textContent = estado.downloadedBytes > 0 || status === "downloading" ? formatarBytes(estado.downloadedBytes || 0) + (estado.totalBytes > 0 ? " de " + formatarBytes(estado.totalBytes) : "") : "";
        const notas = String(estado.releaseNotes || "").trim();
        $('otaNovidades').hidden = !notas;
        $('otaNotas').textContent = notas;
        $('otaRecuperacao').hidden = !estado.recovery;
        $('otaRecuperacao').textContent = estado.recovery || "";
        $('otaUltima').textContent = estado.checkedAt ? "Última verificação: " + new Date(estado.checkedAt).toLocaleString("pt-BR") : "";
        $('otaRodape').textContent = status === "legacy" ? "Instale o APK atualizado para acompanhar o progresso neste painel. A verificação atual continua disponível." : status === "unsupported" ? "No computador você pode desenvolver e testar as telas. A atualização instalada é gerenciada pelo aplicativo Android." : "O download acontece em segundo plano. Salve suas operações antes de reiniciar e aplicar.";
        const indice = ({checking:0,available:0,downloading:1,verifying:2,preparing:2,ready:3,applying:3,updated:4})[status];
        document.querySelectorAll('[data-ota-etapa]').forEach((el,i) => {
            el.dataset.situacao = indice === i ? "atual" : indice > i ? "concluida" : "pendente";
        });
    }
    function atualizar() {
        const ponte = window.PMOBILE_OTA;
        let dados;
        try {
            dados = ponte && typeof ponte.obterEstado === "function" ? JSON.parse(ponte.obterEstado()) : ponte ? {state:"legacy",message:"Você pode procurar atualizações usando o mecanismo já instalado."} : {state:"unsupported",message:"Abra este painel no PMobile do seu celular para atualizar."};
        } catch(e) { dados = {state:"error",message:"Não foi possível consultar o atualizador. Tente novamente."}; }
        const atual = JSON.stringify(dados);
        if (atual !== ultimo) { ultimo = atual; renderizar(dados); }
        confirmarBoot();
    }
    function executar(metodo) {
        const ponte = window.PMOBILE_OTA;
        if (ponte && typeof ponte[metodo] === "function") { ponte[metodo](); atualizar(); }
    }
    window.baixarAtualizacaoOta = () => executar("baixarAtualizacao");
    window.aplicarAtualizacaoOta = () => executar("aplicarAtualizacao");
    window.PMobileAtualizacoes = {renderizar, atualizar, executar, verificarManifestoApkCompatibilidade};
    function confirmarBoot() {
        const ponte = window.PMOBILE_OTA;
        const requisitos = [window.mostrarTelaSistema, window.abrirDadosLocaisPmobile, window.mostrarInicioConfiguracoes, window.abrirValoresTotal];
        if (primeiraPintura && !bootConfirmado && window.PMOBILE_OK && requisitos.every(fn=>typeof fn === "function")
                && $('conteudoPrincipal') && ponte && typeof ponte.confirmarInicializacao === "function" && estado.currentVersion) {
            ponte.confirmarInicializacao(estado.currentVersion); bootConfirmado = true;
        }
    }
    function iniciar() {
        atualizar();
        verificarManifestoApkCompatibilidade();
        // Confirmar somente depois dos listeners de inicialização e da primeira pintura.
        requestAnimationFrame(() => requestAnimationFrame(() => {
            primeiraPintura = true; confirmarBoot();
        }));
        setInterval(() => {
            if (document.hidden) return;
            ciclos++;
            if (ocupados.includes(estado.state) || $('otaPainel')?.getClientRects().length || ciclos % 10 === 0) atualizar();
        }, 1000);
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar);
    else iniciar();
})();

// Adaptadores de acesso às funções históricas. As permissões permanecem
// em cada módulo; o menu não invoca nomes globais dinâmicos.
window.PMobileModulos?.registrarAcao("importar-estoque",abrirImportacao);
window.PMobileModulos?.registrarAcao("conferencias",abrirConferencias);

window.PMOBILE_OK = true;

// Boot apenas restaura a identidade; nunca abre funções sem Iniciar.
document.addEventListener("DOMContentLoaded", function () {
    mostrarBoasVindasPmobile();
    tentarRestaurarLoginPmobile().catch(erro=>console.warn("Restauração de sessão:",erro));
});
window.addEventListener("online",atualizarBoasVindasPmobile);
window.addEventListener("offline",atualizarBoasVindasPmobile);

// ============================================================
// TECLA ESC — RETORNO ENTRE ABAS
// ============================================================
//
// No computador, ESC funciona como o botão Voltar:
// ao abrir uma aba, ESC retorna para a aba anterior.
//
// ============================================================

document.addEventListener(
    "keydown",
    function(evento) {

        if (evento.key !== "Escape") {
            return;
        }

        const aplicacao =
            document.getElementById("aplicacao");

        if (
            !aplicacao ||
            aplicacao.style.display === "none"
        ) {
            return;
        }

        if (!evento.defaultPrevented && fecharOverlayPecasObsoletasPmobile()) {
            evento.preventDefault();
            evento.stopPropagation();
            return;
        }

        // Na Home não há aba anterior para retornar.
        if (obterTelaSistemaAtual() === "homeSistema") {
            return;
        }

        // Não interfere em diálogos/modais que tenham
        // tratamento próprio de ESC.
        const modalAberto =
            document.querySelector(
                ".modal[style*=\"display: flex\"], " +
                ".modal[style*=\"display:block\"], " +
                "[role=\"dialog\"][style*=\"display: flex\"]"
            );

        if (modalAberto) {
            return;
        }

        // Se algum controle local já consumiu o ESC, não navega.
        if (evento.defaultPrevented) {
            return;
        }

        // Detalhes de posições vazias possuem um retorno próprio.
        if (obterTelaSistemaAtual() === "detalhesLocaisVazios" &&
            typeof fecharDetalhesLocaisVazios === "function") {
            fecharDetalhesLocaisVazios();
            evento.preventDefault();
            evento.stopPropagation();
            return;
        }

        if (voltarTelaAnteriorPmobile()) {
            evento.preventDefault();
            evento.stopPropagation();
            return;
        }

        // Fallback: se a tela foi aberta por uma rotina que não
        // registrou histórico, ESC ainda deve retornar para a Home.
        voltarMenu();
        evento.preventDefault();
        evento.stopPropagation();

    }
);


/* ============================================================
   PMOBILE — Configurações
   Camada exclusiva de navegação. Preserva IDs, funções de
   importação, banco, permissões e componentes originais.
   ============================================================ */
(function () {
    "use strict";

    const areas = {
        rastreios: {
            titulo: "Importação de rastreios",
            caminho: "Dados e integrações",
            descricao: "Importe planilhas e gerencie a sincronização OneDrive.",
            painel: "painelConfiguracoesImportacao"
        },
        nf: {
            titulo: "Importação NF",
            caminho: "Dados e integrações",
            descricao: "Acesso às planilhas e ao histórico de notas fiscais.",
            painel: "painelConfiguracoesNF"
        },
        sistema: {
            titulo: "Sistema",
            caminho: "Aplicativo",
            descricao: "Atualizações e informações do PMobile.",
            painel: "painelConfiguracoesSistema"
        },
        conta: {
            titulo: "Minha conta",
            caminho: "Aplicativo",
            descricao: "Informações do usuário e da sessão atual.",
            painel: "painelConfiguracoesUsuario"
        },
        admin: {
            titulo: "Administração",
            caminho: "Área administrativa",
            descricao: "Ferramentas de gerenciamento do PMobile.",
            painel: "painelConfiguracoesAdmin"
        }
    };

    const subareas = {
        usuarios: { titulo: "Usuários", painel: "painelGerenciamentoUsuarios" },
        tokens: { titulo: "Recuperação de tokens e senhas", painel: "painelRecuperacaoCredenciais" },
        arquivos: { titulo: "Arquivos de teste", painel: "painelArquivosTeste" },
        manutencao: { titulo: "Manutenção", painel: "painelConfiguracoesManutencao" }
    };

    let areaAtual = null;
    let subareaAtual = null;
    // Rastreia somente subtelas externas realmente abertas pela Administração.
    let origemSubtelaAdmin = null;

    function elemento(id) {
        return document.getElementById(id);
    }

    function ehAdmin() {
        return !!(window.usuarioPmobileAtual && window.usuarioPmobileAtual.nivel === "ADMIN");
    }

    function esconderPainelSeExistir(id) {
        const painel = elemento(id);
        if (painel) painel.style.display = "none";
    }

    function limparSelecaoVisual() {
        const tela = elemento("configuracoes");
        if (!tela) return;

        tela.querySelectorAll(".config-visivel").forEach(function (painel) {
            painel.classList.remove("config-visivel");
        });
    }

    function atualizarAcessoVisual() {
        const admin = ehAdmin();
        const adminBotao = elemento("configuracoesAbrirAdmin");
        const nfBotao = elemento("configuracoesAbrirNF");
        if (adminBotao) adminBotao.hidden = !admin;
        if (nfBotao) nfBotao.hidden = !admin;
    }

    function apresentarCabecalho(config, sub) {
        const caminho = elemento("configuracoesCaminho");
        const titulo = elemento("configuracoesTitulo");
        const descricao = elemento("configuracoesDescricao");
        if (caminho) caminho.textContent = sub
            ? "PMOBILE / Administração"
            : "PMOBILE / " + config.caminho;
        if (titulo) titulo.textContent = sub ? sub.titulo : config.titulo;
        if (descricao) descricao.textContent = sub
            ? "Ferramenta administrativa do PMobile."
            : config.descricao;
    }

    function atualizarTela() {
        const tela = elemento("configuracoes");
        if (!tela) return;

        atualizarAcessoVisual();
        limparSelecaoVisual();

        const detalhe = areaAtual !== null;
        const hub = elemento("configuracoesHub");
        const cabecalho = elemento("configuracoesCabecalho");

        tela.classList.toggle("configuracoes-detalhe", detalhe);
        if (hub) hub.hidden = detalhe;
        if (cabecalho) cabecalho.hidden = !detalhe;

        if (!detalhe) return;

        const area = areas[areaAtual];
        const sub = subareaAtual ? subareas[subareaAtual] : null;
        if (!area) return;
        apresentarCabecalho(area, sub);

        const id = sub ? sub.painel : area.painel;
        const painel = elemento(id);
        if (painel) painel.classList.add("config-visivel");

        // Os detalhes antigos continuam existindo para não perder campos,
        // ações e listeners. Nesta navegação a página é aberta diretamente.
        if (!sub && painel) {
            const detalhes = painel.querySelector(":scope > details.configuracoes-accordion");
            if (detalhes) detalhes.open = true;
        }

        // Evita manter a posição de rolagem de um módulo diferente.
        window.scrollTo({ top: 0, behavior: "auto" });
    }

    function prepararPainelAdmin() {
        const admin = elemento("painelConfiguracoesAdmin");
        if (admin) admin.style.display = ehAdmin() ? "block" : "none";
        esconderPainelSeExistir("painelGerenciamentoUsuarios");
        esconderPainelSeExistir("painelRecuperacaoCredenciais");
        esconderPainelSeExistir("painelConfiguracoesManutencao");
        esconderPainelSeExistir("painelArquivosTeste");
    }

    window.mostrarInicioConfiguracoes = function () {
        areaAtual = null;
        subareaAtual = null;
        origemSubtelaAdmin = null;
        if (typeof limparCredenciaisAdminVisiveis === "function") limparCredenciaisAdminVisiveis();
        atualizarTela();
    };

    window.abrirAreaConfiguracoes = function (nome) {
        const config = areas[nome];
        if (!config) return;

        if ((nome === "nf" || nome === "admin") && !ehAdmin()) {
            alert("Acesso administrativo negado.");
            return;
        }

        if (nome === "nf") {
            if (typeof atualizarAcessoAdminRastreio === "function") {
                atualizarAcessoAdminRastreio();
            }
            const nf = elemento("painelConfiguracoesNF");
            if (!nf || nf.hidden) {
                alert("A importação de notas fiscais não está disponível para esta sessão.");
                return;
            }
        }

        if (nome === "admin") {
            prepararPainelAdmin();
        } else {
            esconderPainelSeExistir("painelGerenciamentoUsuarios");
            esconderPainelSeExistir("painelRecuperacaoCredenciais");
            if (typeof limparCredenciaisAdminVisiveis === "function") limparCredenciaisAdminVisiveis();
            esconderPainelSeExistir("painelConfiguracoesManutencao");
            esconderPainelSeExistir("painelArquivosTeste");
        }

        areaAtual = nome;
        subareaAtual = null;
        atualizarTela();
    };

    window.abrirSubareaConfiguracoes = function (nome) {
        if (!ehAdmin()) {
            alert("Acesso administrativo negado.");
            return;
        }

        if (nome === "locais" || nome === "divergencias") {
            const abrir = nome === "locais" ? window.abrirLocais : window.abrirDivergencias;
            if (typeof abrir !== "function") return;
            const atualAntes = typeof obterTelaSistemaAtual === "function"
                ? obterTelaSistemaAtual()
                : null;
            abrir();
            const atualDepois = typeof obterTelaSistemaAtual === "function"
                ? obterTelaSistemaAtual()
                : null;
            // Só arma o retorno se a função original realmente abriu a subtela.
            if (atualAntes === "configuracoes" &&
                atualDepois === (nome === "locais" ? "locais" : "divergencias")) {
                origemSubtelaAdmin = atualDepois;
            }
            return;
        }
        if (!subareas[nome]) return;

        if (nome === "tokens") {
            if (typeof abrirSolicitacoesResetToken === "function") abrirSolicitacoesResetToken();
        } else if (nome === "usuarios") {
            if (typeof abrirGerenciamentoUsuarios === "function") {
                abrirGerenciamentoUsuarios();
            }
        } else if (nome === "arquivos") {
            if (typeof abrirArquivosTeste === "function") {
                abrirArquivosTeste();
            }
        } else if (nome === "manutencao") {
            if (typeof abrirManutencaoBanco === "function") {
                abrirManutencaoBanco();
            }
            const admin = elemento("painelConfiguracoesAdmin");
            if (admin) admin.style.display = "none";
        }

        const painel = elemento(subareas[nome].painel);
        // Respeita a validação original: se ela não abriu o painel,
        // não permite exibir uma página vazia ou sem autorização.
        if (!painel || painel.style.display === "none") return;

        areaAtual = "admin";
        subareaAtual = nome;
        atualizarTela();
    };

    window.voltarConfiguracoes = function () {
        if (subareaAtual) {
            if (subareaAtual === "usuarios" && typeof fecharGerenciamentoUsuarios === "function") {
                fecharGerenciamentoUsuarios();
            } else if (subareaAtual === "arquivos" && typeof fecharArquivosTeste === "function") {
                fecharArquivosTeste();
            } else if (subareaAtual === "tokens") {
                if (typeof limparCredenciaisAdminVisiveis === "function") limparCredenciaisAdminVisiveis();
            }
            prepararPainelAdmin();
            areaAtual = ehAdmin() ? "admin" : null;
            subareaAtual = null;
            atualizarTela();
            return;
        }

        areaAtual = null;
        atualizarTela();
    };

    // Consumidor de Voltar: respeita cada etapa interna das Configurações.
    window.voltarUmNivelConfiguracoes = function (telaAtual) {
        if (telaAtual === "configuracoes" && (subareaAtual !== null || areaAtual !== null)) {
            window.voltarConfiguracoes();
            return true;
        }

        if ((telaAtual === "locais" || telaAtual === "divergencias") &&
            origemSubtelaAdmin === telaAtual) {
            origemSubtelaAdmin = null;
            if (typeof mostrarTelaSistema === "function") {
                mostrarTelaSistema("configuracoes", "menuConfiguracoes", true);
            }
            // A página pai é Administração, não o menu inicial do PMobile.
            window.abrirAreaConfiguracoes("admin");
            return true;
        }
        return false;
    };

    window.PMobileModulos?.registrarRetorno("configuracoes",window.voltarUmNivelConfiguracoes);

    document.addEventListener("DOMContentLoaded", function () {
        // Se a aplicação for aberta sem passar pela função de navegação,
        // mantém a tela inicial coesa e protege os cartões administrativos.
        if (elemento("configuracoesHub")) {
            window.mostrarInicioConfiguracoes();
        }
    });
})();
