// app.js

// 1. Configuração da API
const API_URL = "https://692389693ad095fb8470d4e1.mockapi.io/rafaAtividade/v1";

// 2. Inicialização de Dados Locais (Comentários e Cookies)
function initLocalData() {
    // Comentários Fictícios Iniciais
    if (!localStorage.getItem('site_comments')) {
        const dummyComments = [
            // Comentários para ID 2 (Torto Arado - Atual)
            { id: 101, bookId: "2", userName: "Vanessa Melo", content: "A relação das irmãs é muito profunda. Estou amando!", date: new Date().toISOString() },
            { id: 102, bookId: "2", userName: "Carlos Eduardo", content: "A escrita é poética e dura ao mesmo tempo.", date: new Date().toISOString() },
            
            // Comentários para ID 3 (Dom Casmurro - Lido)
            { id: 103, bookId: "3", userName: "João Silva", content: "Para mim, Capitu traiu sim! O olhar não mente.", date: "2025-10-15T10:00:00.000Z" },
            { id: 104, bookId: "3", userName: "Ana Clara", content: "Bentinho é um narrador não confiável. Capitu é inocente.", date: "2025-10-16T14:30:00.000Z" },

            // Comentários para ID 4 (1984 - Lido)
            { id: 105, bookId: "4", userName: "Pedro H.", content: "Assustadoramente atual.", date: "2025-09-20T09:00:00.000Z" }
        ];
        localStorage.setItem('site_comments', JSON.stringify(dummyComments));
    }
}

// --- LÓGICA DE COOKIES (NOVO) ---
function checkCookieConsent() {
    const consent = localStorage.getItem('cookie_consent');
    const banner = document.getElementById('cookie-banner');
    
    if (!consent && banner) {
        banner.classList.remove('d-none'); // Mostra se não aceitou ainda
    } else if (banner) {
        banner.classList.add('d-none'); // Garante que esteja escondido
    }
}

function acceptCookies() {
    localStorage.setItem('cookie_consent', 'true');
    document.getElementById('cookie-banner').classList.add('d-none');
}

// --- UI DA HOME ---
function updateHomeContent() {
    const user = localStorage.getItem('user');
    const areaVisitante = document.getElementById('area-visitante');
    const areaMembro = document.getElementById('area-membro');
    const msgBoasVindas = document.getElementById('msg-boas-vindas');

    if (areaVisitante && areaMembro) {
        if (user) {
            const userData = JSON.parse(user);
            areaVisitante.classList.add('d-none');
            areaMembro.classList.remove('d-none');
            msgBoasVindas.innerText = `Bem-vindo(a) de volta, ${userData.name.split(' ')[0]}!`;
        } else {
            areaVisitante.classList.remove('d-none');
            areaMembro.classList.add('d-none');
        }
    }
}

// --- AUTENTICAÇÃO ---
function registerUser(name, email, password) {
    fetch(`${API_URL}/users`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({ name, email, password })
    }).then(res => {
        if (res.ok) {
            alert('Cadastro realizado! Faça login.');
            window.location.href = 'login.html';
        } else {
            alert('Erro ao cadastrar.');
        }
    });
}

function loginUser(email, password) {
    fetch(`${API_URL}/users?email=${email}`)
    .then(res => res.json())
    .then(users => {
        const user = users.find(u => u.password === password); 
        if (user) {
            localStorage.setItem('user', JSON.stringify(user));
            window.location.href = 'index.html';
        } else {
            alert('E-mail ou senha inválidos.');
        }
    });
}

function logout() {
    localStorage.removeItem('user');
    window.location.href = 'login.html';
}

function checkAuth() {
    const user = localStorage.getItem('user');
    if (!user) {
        window.location.href = 'login.html';
        return null;
    }
    return JSON.parse(user);
}

function updateNav() {
    const user = localStorage.getItem('user');
    const navAuth = document.getElementById('nav-auth');
    if (navAuth) {
        if (user) {
            const userData = JSON.parse(user);
            navAuth.innerHTML = `
                <li class="nav-item"><span class="nav-link text-white">Olá, ${userData.name.split(' ')[0]}</span></li>
                <li class="nav-item"><a class="nav-link" href="#" onclick="logout()">Sair</a></li>
            `;
        } else {
            navAuth.innerHTML = `
                <li class="nav-item"><a class="nav-link" href="login.html">Login</a></li>
                <li class="nav-item"><a class="btn btn-outline-light ms-2" href="cadastro.html">Inscreva-se</a></li>
            `;
        }
    }
}

// --- LIVROS E COMENTÁRIOS ---
async function loadHomeCarousel() {
    try {
        const res = await fetch(`${API_URL}/books`);
        const books = await res.json();

        const nextBook = books.find(b => b.status === 'proximo');
        const currentBook = books.find(b => b.status === 'atual');
        const prevBook = books.find(b => b.status === 'lido'); // Pega o primeiro lido encontrado

        if(nextBook) document.getElementById('slide-proximo').innerHTML = createCarouselItem(nextBook, 'Próximo Mês', false);
        if(currentBook) document.getElementById('slide-atual').innerHTML = createCarouselItem(currentBook, 'Leitura Atual', true);
        if(prevBook) document.getElementById('slide-anterior').innerHTML = createCarouselItem(prevBook, 'Mês Anterior', true);
    } catch (e) { console.error(e); }
}

function createCarouselItem(book, label, showLink) {
    return `
        <div class="text-center p-4">
            <span class="badge bg-warning text-dark mb-3">${label}</span>
            <img src="${book.coverImage}" class="d-block mx-auto mb-3 shadow" style="max-height: 350px; border-radius: 5px;" alt="${book.title}">
            <h3 class="h4">${book.title}</h3>
            <p class="text-muted">${book.author}</p>
            ${showLink ? `<a href="detalhes.html?id=${book.id}" class="btn btn-primary-custom mt-2">Participar da Discussão</a>` : ''}
        </div>
    `;
}

async function loadAcervo() {
    checkAuth(); 
    try {
        const res = await fetch(`${API_URL}/books?status=lido`);
        const books = await res.json();
        const list = document.getElementById('lista-acervo');
        
        list.innerHTML = books.map(book => `
            <div class="col-md-4 mb-4">
                <div class="card card-custom h-100">
                    <img src="${book.coverImage}" class="card-img-top" alt="${book.title}" style="height: 250px; object-fit: cover;">
                    <div class="card-body d-flex flex-column">
                        <h5 class="card-title">${book.title}</h5>
                        <p class="card-text text-muted small">${book.author}</p>
                        <p class="card-text flex-grow-1">${book.description.substring(0, 80)}...</p>
                        <a href="detalhes.html?id=${book.id}" class="btn btn-primary-custom w-100 mt-auto">Ver Discussão</a>
                    </div>
                </div>
            </div>
        `).join('');
    } catch (e) { console.error(e); }
}

async function loadDetails() {
    const user = checkAuth();
    if (!user) return;

    const params = new URLSearchParams(window.location.search);
    const bookId = params.get('id');
    if(!bookId) return;

    try {
        const bookRes = await fetch(`${API_URL}/books/${bookId}`);
        const book = await bookRes.json();
        
        document.getElementById('detalhe-titulo').innerText = book.title;
        document.getElementById('detalhe-autor').innerText = book.author;
        document.getElementById('detalhe-sinopse').innerText = book.description;
        document.getElementById('detalhe-capa').src = book.coverImage;

        loadCommentsFromLocal(bookId);

        document.getElementById('form-comentario').onsubmit = (e) => {
            e.preventDefault();
            postCommentToLocal(bookId, user);
        };
    } catch (e) { console.error(e); }
}

function loadCommentsFromLocal(bookId) {
    const allComments = JSON.parse(localStorage.getItem('site_comments') || '[]');
    const bookComments = allComments.filter(c => String(c.bookId) === String(bookId));
    bookComments.sort((a, b) => new Date(b.date) - new Date(a.date));

    const list = document.getElementById('lista-comentarios');
    if (bookComments.length === 0) {
        list.innerHTML = '<p class="text-muted fst-italic">Seja o primeiro a comentar sobre este livro!</p>';
        return;
    }

    list.innerHTML = bookComments.map(c => `
        <div class="card mb-3 shadow-sm border-0 bg-light">
            <div class="card-body">
                <div class="d-flex justify-content-between align-items-center mb-1">
                    <h6 class="card-subtitle fw-bold text-primary-custom">${c.userName}</h6>
                    <small class="text-muted" style="font-size: 0.75rem;">${new Date(c.date).toLocaleDateString()}</small>
                </div>
                <p class="card-text mb-0">${c.content}</p>
            </div>
        </div>
    `).join('');
}

function postCommentToLocal(bookId, user) {
    const contentInput = document.getElementById('texto-comentario');
    const content = contentInput.value.trim();
    if (!content) return;

    const newComment = {
        id: Date.now(),
        bookId: bookId,
        userId: user.id,
        userName: user.name,
        content: content,
        date: new Date().toISOString()
    };

    const allComments = JSON.parse(localStorage.getItem('site_comments') || '[]');
    allComments.push(newComment);
    localStorage.setItem('site_comments', JSON.stringify(allComments));

    contentInput.value = '';
    loadCommentsFromLocal(bookId);
}

// Inicialização Global
document.addEventListener('DOMContentLoaded', () => {
    initLocalData();
    updateNav();
    updateHomeContent();
    checkCookieConsent(); // Verifica Cookies
    
    // Roteamento Simples
    const path = window.location.pathname;
    if (path.includes('index.html') || path.endsWith('/')) loadHomeCarousel();
    if (path.includes('acervo.html')) loadAcervo();
    if (path.includes('detalhes.html')) loadDetails();
    
    // Listeners Forms
    const formLogin = document.getElementById('form-login');
    if(formLogin) formLogin.addEventListener('submit', (e) => {
        e.preventDefault();
        loginUser(document.getElementById('email').value, document.getElementById('senha').value);
    });

    const formCadastro = document.getElementById('form-cadastro');
    if(formCadastro) formCadastro.addEventListener('submit', (e) => {
        e.preventDefault();
        registerUser(document.getElementById('nome').value, document.getElementById('email').value, document.getElementById('senha').value);
    });
});