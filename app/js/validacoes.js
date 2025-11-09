const API_BASE_URL = 'http://localhost:8080'; 

let carrinho = JSON.parse(localStorage.getItem('carrinho')) || [];

const toggleError = (element, condition) => {
    if (condition) {
        element.classList.add('input-error');
    } else {
        element.classList.remove('input-error');
    }
};

function atualizarContadorCarrinho() {
    const botaoCarrinho = document.querySelector('.btn-secondary span');
    if (botaoCarrinho && botaoCarrinho.textContent.includes('Carrinho')) {
        const quantidade = carrinho.length;
        botaoCarrinho.textContent = `Carrinho (${quantidade})`;
    }
}

function salvarCarrinho() {
    localStorage.setItem('carrinho', JSON.stringify(carrinho));
    atualizarContadorCarrinho();
}

function adicionarAoCarrinho(id, sabor, preco) {
    carrinho.push({ id, sabor, preco });
    salvarCarrinho();
    alert(`"${sabor}" adicionada ao carrinho!`);
}

let menuCarregado = false;

function carregarMenu() {
    const gridContainer = document.getElementById('grid-pizzas'); 
    if (!gridContainer || menuCarregado) return;
    
    menuCarregado = true;

    fetch(API_BASE_URL + '/pizzas')
        .then(response => response.json())
        .then(pizzas => {
            gridContainer.innerHTML = ''; 

            pizzas.forEach(pizza => {
                const pizzaCard = document.createElement('div');
                pizzaCard.className = 'pizza-card';
                pizzaCard.setAttribute('data-pizza-id', pizza.id);
                pizzaCard.setAttribute('data-preco', pizza.preco);
                
                pizzaCard.innerHTML = `
                    <div class="pizza-image" style="background-image: url('img/pizza_default.jpg'), url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgZmlsbD0iI2YzZTdlNyIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTQiIGZpbGw9IiM5YTRjNGMiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5QaXp6YTwvdGV4dD48L3N2Zz4=');"></div>
                    <div class="pizza-info">
                        <p class="pizza-name">${pizza.sabor}</p>
                        <p class="pizza-price">R$ ${pizza.preco.toFixed(2).replace('.', ',')}</p>
                        <button onclick="adicionarAoCarrinho(${pizza.id}, '${pizza.sabor}', ${pizza.preco})" class="btn-add-cart">
                            Adicionar
                        </button>
                    </div>
                `;
                
                gridContainer.appendChild(pizzaCard);
            });
        })
        .catch(error => {
            console.error('Erro ao carregar o menu:', error);
            gridContainer.innerHTML = '<p class="error-message">Falha ao carregar as pizzas do servidor.</p>';
            menuCarregado = false; 
        });
}

function carregarPedido() {
    const tbody = document.querySelector('.order-table tbody');
    if (!tbody) return;

    tbody.innerHTML = '';

    if (carrinho.length === 0) {
        tbody.innerHTML = '<tr><td colspan="3" class="table-empty">Nenhuma pizza no carrinho</td></tr>';
        return;
    }

    const pizzasAgrupadas = carrinho.reduce((acc, pizza) => {
        const existe = acc.find(p => p.sabor === pizza.sabor);
        if (existe) {
            existe.quantidade++;
        } else {
            acc.push({ ...pizza, quantidade: 1 });
        }
        return acc;
    }, []);

    pizzasAgrupadas.forEach(pizza => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td class="table-col-pizza">${pizza.sabor}</td>
            <td class="table-col-qty table-secondary-text">${pizza.quantidade}</td>
            <td class="table-col-price table-secondary-text">R$ ${(pizza.preco * pizza.quantidade).toFixed(2).replace('.', ',')}</td>
        `;
        tbody.appendChild(row);
    });
}

function calcularTotal() {
    if (carrinho.length === 0) {
        alert('O carrinho está vazio!');
        return;
    }

    const total = carrinho.reduce((sum, pizza) => sum + pizza.preco, 0);
    alert(`Valor Total: R$ ${total.toFixed(2).replace('.', ',')}`);
}

document.addEventListener('DOMContentLoaded', () => {
    const formPedido = document.getElementById('form-pedido');
    const inputNome = document.getElementById('nome');
    const inputEndereco = document.getElementById('endereco');
    const btnCalcularTotal = document.getElementById('calcular-total');

    atualizarContadorCarrinho();

    if (window.location.pathname.includes('index.html') || window.location.pathname.endsWith('/')) {
        carregarMenu();
    }

    if (window.location.pathname.includes('pedido.html')) {
        carregarPedido();
    }

    if (btnCalcularTotal) {
        btnCalcularTotal.addEventListener('click', calcularTotal);
    }

    if (formPedido) {
        formPedido.addEventListener('submit', function(e) {
            e.preventDefault(); 

            if (carrinho.length === 0) {
                alert('Adicione pelo menos uma pizza ao carrinho!');
                return;
            }

            const nome = inputNome.value.trim();
            const endereco = inputEndereco.value.trim();

            let isValid = true;

            if (nome.length < 3) { 
                toggleError(inputNome, true); 
                isValid = false; 
            } else { 
                toggleError(inputNome, false); 
            }
            
            if (endereco.length < 5) { 
                toggleError(inputEndereco, true); 
                isValid = false; 
            } else { 
                toggleError(inputEndereco, false); 
            }

            if (isValid) {
                const dadosPedido = {
                    cliente: {
                        nome: nome,
                        endereco: endereco
                    },
                    pizzas: carrinho.map(pizza => ({
                        sabor: pizza.sabor,
                        preco: pizza.preco
                    }))
                };
                
                fetch(API_BASE_URL + '/pedidos', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(dadosPedido)
                })
                .then(response => {
                    if (response.status === 201) { 
                        return response.json();
                    } else {
                        return response.text().then(text => { 
                            throw new Error(`[Status ${response.status}] ${text || 'Falha desconhecida.'}`); 
                        });
                    }
                })
                .then(data => {
                    localStorage.setItem('pedidoConfirmado', JSON.stringify(data));
                    carrinho = [];
                    localStorage.removeItem('carrinho');
                    window.location.href = 'confirmacao.html'; 
                })
                .catch(error => {
                    console.error('Falha na integração do pedido:', error);
                    localStorage.setItem('erroMensagem', error.message);
                    window.location.href = 'erro.html'; 
                });

            } else {
                alert("Por favor, preencha os campos Nome e Endereço corretamente.");
            }
        });
    }
});