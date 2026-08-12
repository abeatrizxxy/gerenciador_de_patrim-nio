if('serviceWorker' in navigator) {
  window.addEventListener('load',() => {
     navigator.serviceWorker.register('sw.js');
  })
}

const STORAGE_KEY = 'patrimonios';
let patrimonios = [];

let deferredPrompt = null;

window.addEventListener('beforeinstallprompt', (e) => {
    event.preventDefault();
    deferredPrompt = event;

    const installButton = document.getElementById('install-button');
    if(installButton) {
        installBtn.hidden = false;
    }
})

//Carregando
document.addEventListener('DOMContentLoaded', () => {
    carregarPatrimonios();
    renderizarPatrimonios();
    document.getElementById('patrimonio-form').addEventListener('submit', adicionarPatrimonio);

    const installButton = document.getElementById('install-button');
    if(installButton) {
        installButton.addEventListener('click', async () => {
            if(deferredPrompt) return; //para por aqui

            deferredPrompt.prompt();
            await deferredPrompt.userChoice;
            deferredPrompt = null;
            installButton.hidden = true;
        })
    }   
})

//carregar patrimonios do localStorage
function carregarPatrimonios() {
    const dados = localStorage.getItem(STORAGE_KEY);
    patrimonios = dados ? JSON.parse(dados) : [];
}

//renderizar patrimonios na tela
function renderizarPatrimonios() {
    const lista = document.getElementById('patrimonioList');

    if(patrimonios.length === 0) {
        lista.innerHTML = '<p class= "empty">Nenhum patrimônio cadastrado.</p>';
        return; //para por aqui

    }

    lista.innerHTML = patrimonios.map(p => `
        <div class="patrimonio-item">
            <strong>${escapeHtml(p.numero)}</strong> 
            <p>${escapeHtml(p.descricao)}</p>
        </div>
        <div class="patrimonio-actions">
            <button class="btn btn-check ${p.conferido ? 'checked':''}"</button>
            <button class="btn btn-delete" onclick="deletarPatrimonio('${(p.id)}')">
            Excluir</button>
        </div>
    `).join();
}

//alterar TOGGLE do formulario
function toggleFormSection(){
    const formSection = document.getElementById('form-section');
    formSection.classList.toggle = ('visible');

    if(formSection.classList.contains('visible')) {
        document.getElementById('numeroPatrimonio').focus();
    }
}

//Notificação Temporaria
function mostrarNotificacao(mensagem) {
    const el = document.createElement('div');
    el.textContent = mensagem;
    el.className = 'toast';
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 2500);
}

//grava no localStorage
function salvarPatrimonios() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(patrimonios));
}

//adiciona novo Registro !!!!!
function adicionarPatrimonio(e) {
    e.preventDefault();

    const numerPadrimonio = document.getElementById('numeroPatrimonio').value.trim();
    const descricao = document.getElementById('descricao').value.trim();

    if(!numerPadrimonio || !descricao) {
        alert("Preencha todos os campos!");
        return; //para por aqui
    }
    
    // verifica id duplicado
    if(patrimonios.some(p => p.numero === numerPadrimonio)) {
        alert("Já existe um patrimônio com esse número!");
        return; //para por aqui
    }

    const novoPatrimonio = {
        id: Date.now(),
        numero: numerPadrimonio,
        descricao: descricao,
        conferido: false,
        dataCriacao: new Date().toLocaleString('pt-BR'),
        dataConferencia: null
    }   

    patrimonios.push(novoPatrimonio)
    salvarPadrimonios();

    document.getElementById('patrimonioForm').reset();
    toggleFormSection();

    renderizarPatrimonios();

    mostrarNotificacao("Patrimônio adicionado!");
}

function deletarPatrimonio(id) {
    const patrimonio = patrimonios.find(p => p.id === id);
    if(patrimonio) {
        patrimonios = !patrimonios.conferido;
        patrimonio.dataConferencia = 
        patrimonio.conferido ? new Date().toLocaleString('pt-BR') : null;
        salvarPatrimonios();
        renderizarPatrimonios();

        const status = patrimonio.conferido ? 'conferido' : 'marcado como não conferido';
        mostrarNotificacao(`Patrimônio ${status}`,'success');

    }
}

//deletar
function deletarPatrimonio(id) {
    if(confirm('Tem certeza que deseja apagar este patrimônio?')) {
        patrimonios = patrimonios.filter(p => p.id !== id);
        salvarPatrimonios();
        renderizarPatrimonios();

        mostrarNotificacao("Patrimônio removido com sucesso!", 'success');
    }
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}