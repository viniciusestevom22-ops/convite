// 1) E-mail automático: crie a chave grátis em web3forms.com e cole aqui.
const ACCESS_KEY = "d0e42420-92a9-4ebe-bf15-e56f9f39c1bf";

// 2) WhatsApp (opcional, só aparece se o e-mail falhar): número com DDI e DDD, só dígitos.
//    Ex: "5547999999999"
const WHATSAPP_NUMERO = "55SEUNUMERO";

const emailConfigurado = !ACCESS_KEY.includes("SUA_CHAVE");
const numeroConfigurado = !WHATSAPP_NUMERO.includes("SEUNUMERO");

const telaConvite = document.getElementById("screenInvite");
const telaPlano = document.getElementById("screenPlan");
const acceptButton = document.getElementById("acceptButton");
const thinkButton = document.getElementById("thinkButton");
const naoButton = document.getElementById("noButton");
const response = document.getElementById("response");
const form = document.getElementById("planForm");
const diaInput = document.getElementById("dia");
const resumo = document.getElementById("summary");
const resumoLista = document.getElementById("summaryList");
const resumoNota = document.getElementById("summaryNote");
const resumoAcao = document.getElementById("summaryAction");

// Fase 1: cada clique em "Vou pensar" mostra uma mensagem diferente
const mensagensPensar = [
    "Analisando sua resposta... Não demore, o desenvolvedor está ansioso KKKKK",
    "Erro 408: tempo de resposta excedido. Tentando novamente...",
    "O servidor insiste: a resposta certa é 'Aceitar'. 😌",
    "Aviso: o botão 'Vou pensar' ficou nervoso e vai começar a fugir de você... 😬"
];

// Fase 2: o botão foge a cada tentativa de chegar perto dele
const mensagensFuga = [
    "Ops! O botão 'Vou pensar' saiu correndo. 🏃💨",
    "Ele é rápido, hein? Tenta de novo... 😏",
    "Spoiler: o botão rosa não foge, só fica maior. 💖",
    "Último aviso: ele está quase pedindo demissão. 📄"
];

// Fase 3: o botão some de vez
const mensagemFinal = "O 'Vou pensar' foi removido por excesso de enrolação. Só sobrou uma opção. 😄";

const LIMITE_FUGAS = mensagensFuga.length + 1;

// Botão "Não" (pequeno, no canto): cada clique mostra uma mensagem, até ele sumir
const mensagensNao = [
    "Tem certeza? 🥺",
    "Hmm... o servidor não reconheceu esse botão. Tenta o rosa. 😅",
    "Esse botão é só enfeite, de verdade. 😌",
    "Última chance: pensa com carinho... 💭"
];
const mensagemNaoFinal = "Ok, ok... removi o 'Não' também. Só sobrou o 'Aceitar'. 😄";

let cliques = 0;
let naos = 0;
let fugas = 0;
let fugindo = false;
let aceito = false;

// Não deixa escolher um dia que já passou
(function definirDataMinima() {
    const hoje = new Date();
    const ano = hoje.getFullYear();
    const mes = String(hoje.getMonth() + 1).padStart(2, "0");
    const dia = String(hoje.getDate()).padStart(2, "0");
    diaInput.min = ano + "-" + mes + "-" + dia;
})();

function escrever(texto) {
    response.textContent = texto;
}

// O botão "Aceitar" vai crescendo a cada clique em "Vou pensar"
function crescerAceitar() {
    const nivel = Math.min(cliques + naos, 6);
    acceptButton.style.fontSize = 15 + nivel * 2 + "px";
    acceptButton.style.padding = 14 + nivel * 3 + "px";
    acceptButton.style.flexGrow = 1 + nivel * 0.6;
}

// Joga o botão para um ponto aleatório da tela, longe do "Aceitar"
function mover() {
    const margem = 10;
    const largura = thinkButton.offsetWidth;
    const altura = thinkButton.offsetHeight;
    const maxX = Math.max(margem, window.innerWidth - largura - margem);
    const maxY = Math.max(margem, window.innerHeight - altura - margem);
    const aceitar = acceptButton.getBoundingClientRect();

    let x = margem;
    let y = margem;

    for (let tentativa = 0; tentativa < 20; tentativa++) {
        x = margem + Math.random() * (maxX - margem);
        y = margem + Math.random() * (maxY - margem);

        const sobrepoe =
            x < aceitar.right + 12 &&
            x + largura > aceitar.left - 12 &&
            y < aceitar.bottom + 12 &&
            y + altura > aceitar.top - 12;

        if (!sobrepoe) break;
    }

    thinkButton.style.left = x + "px";
    thinkButton.style.top = y + "px";
}

function sumirBotao() {
    thinkButton.hidden = true;
    escrever(mensagemFinal);
    acceptButton.classList.add("destaque");
}

function fugir() {
    if (aceito || thinkButton.hidden) return;

    // Na primeira fuga, o botão sai do fluxo da página mantendo o tamanho e o lugar
    if (!thinkButton.classList.contains("fugitivo")) {
        const r = thinkButton.getBoundingClientRect();
        thinkButton.style.width = r.width + "px";
        thinkButton.style.height = r.height + "px";
        thinkButton.style.left = r.left + "px";
        thinkButton.style.top = r.top + "px";
        thinkButton.classList.add("fugitivo");
        void thinkButton.offsetWidth; // aplica o estilo antes de mover, para animar
    }

    fugas++;

    if (fugas >= LIMITE_FUGAS) {
        sumirBotao();
        return;
    }

    mover();
    escrever(mensagensFuga[fugas - 1]);
}

function mostrarTelaPlano() {
    telaConvite.hidden = true;
    telaPlano.hidden = false;
    window.scrollTo(0, 0);
    telaPlano.querySelector("h2").focus();
}

// "2026-11-28" -> "sábado, 28/11/2026"
function formatarData(valor) {
    const [ano, mes, dia] = valor.split("-").map(Number);
    const data = new Date(ano, mes - 1, dia);
    const semana = data.toLocaleDateString("pt-BR", { weekday: "long" });
    return semana + ", " + String(dia).padStart(2, "0") + "/" + String(mes).padStart(2, "0") + "/" + ano;
}

// Manda as escolhas para o seu e-mail pelo Web3Forms. Devolve true se deu certo.
async function enviarPorEmail(itens) {
    const mensagem = itens.map(([rotulo, valor]) => rotulo + ": " + valor).join("\n");

    try {
        const resposta = await fetch("https://api.web3forms.com/submit", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Accept: "application/json"
            },
            body: JSON.stringify({
                access_key: ACCESS_KEY,
                subject: "Ela aceitou o convite! 🎉",
                from_name: "Site do convite",
                message: mensagem
            })
        });
        const dados = await resposta.json();
        return dados.success === true;
    } catch (erro) {
        return false;
    }
}

function criarLinkWhatsapp(itens) {
    const texto =
        "Aceitei o convite! 😄\n\n" +
        itens.map(([rotulo, valor]) => "• " + rotulo + ": " + valor).join("\n");

    const link = document.createElement("a");
    link.className = "whatsapp-link";
    link.href = "https://wa.me/" + WHATSAPP_NUMERO + "?text=" + encodeURIComponent(texto);
    link.target = "_blank";
    link.rel = "noopener";
    link.textContent = "Enviar pelo WhatsApp";
    return link;
}

function mostrarResumo(itens, enviado) {
    form.hidden = true;
    telaPlano.querySelector(".intro-plano").hidden = true;
    telaPlano.querySelector("h2").textContent = "Tudo certo!";

    resumoLista.textContent = "";
    itens.forEach(([rotulo, valor]) => {
        const linha = document.createElement("p");
        const negrito = document.createElement("strong");
        negrito.textContent = rotulo + ": ";
        linha.appendChild(negrito);
        linha.appendChild(document.createTextNode(valor));
        resumoLista.appendChild(linha);
    });

    resumoAcao.textContent = "";

    if (enviado) {
        resumoNota.textContent = "Pronto! O desenvolvedor já recebeu as suas escolhas. 🎉";
    } else if (emailConfigurado) {
        // O envio por e-mail falhou: plano B
        if (numeroConfigurado) {
            resumoNota.textContent = "Não consegui enviar automaticamente. Toque no botão abaixo para mandar pelo WhatsApp.";
            resumoAcao.appendChild(criarLinkWhatsapp(itens));
        } else {
            resumoNota.textContent = "Não consegui enviar agora. Tire um print desta tela e mande pro desenvolvedor! 😅";
        }
    } else if (numeroConfigurado) {
        resumoNota.textContent = "Falta só um passo: mandar as suas escolhas pro desenvolvedor.";
        resumoAcao.appendChild(criarLinkWhatsapp(itens));
    } else {
        resumoNota.textContent = "Escolhas registradas! O desenvolvedor vai entrar em contato.";
    }

    resumo.hidden = false;
    window.scrollTo(0, 0);
}

acceptButton.addEventListener("click", () => {
    if (aceito) return;
    aceito = true;

    thinkButton.hidden = true;
    naoButton.hidden = true;
    acceptButton.classList.remove("destaque");

    escrever("Convite aceito! 🎉 Vamos planejar o encontro...");
    setTimeout(mostrarTelaPlano, 1500);
});

// Botão "Não": mensagens engraçadas e, no fim, ele some
naoButton.addEventListener("click", () => {
    if (aceito) return;

    if (naos >= mensagensNao.length) {
        naoButton.hidden = true;
        escrever(mensagemNaoFinal);
        acceptButton.classList.add("destaque");
        return;
    }

    escrever(mensagensNao[naos]);
    naos++;
    crescerAceitar();
});

// Mouse ou dedo chegando perto do botão: se ele já está nervoso, ele foge
thinkButton.addEventListener("pointerenter", () => {
    if (fugindo) fugir();
});

// Clique de verdade (ou Enter pelo teclado)
thinkButton.addEventListener("click", () => {
    if (fugindo) {
        fugir();
        return;
    }

    escrever(mensagensPensar[cliques]);
    cliques++;
    crescerAceitar();

    if (cliques >= mensagensPensar.length) {
        fugindo = true;
        thinkButton.classList.add("nervoso");
    }
});

// Se a tela mudar de tamanho, o botão fugitivo não pode ficar fora dela
window.addEventListener("resize", () => {
    if (fugindo && !thinkButton.hidden && thinkButton.classList.contains("fugitivo")) {
        mover();
    }
});

form.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    const dados = new FormData(form);
    const itens = [
        ["Dia", formatarData(dados.get("dia"))],
        ["Horário", dados.get("horario")],
        ["Comida", dados.get("comida")],
        ["Programa", dados.get("programa")]
    ];

    const lugar = dados.get("lugar").trim();
    if (lugar) itens.push(["Lugar", lugar]);

    const obs = dados.get("obs").trim();
    if (obs) itens.push(["Recado", obs]);

    let enviado = false;

    if (emailConfigurado) {
        const botao = form.querySelector(".primary-button");
        botao.disabled = true;
        botao.textContent = "Enviando...";
        enviado = await enviarPorEmail(itens);
    }

    mostrarResumo(itens, enviado);
});