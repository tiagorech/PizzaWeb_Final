package com.senac.PizzaWebBackend.service;
import com.senac.PizzaWebBackend.model.Cliente;
import com.senac.PizzaWebBackend.model.Pedido;
import com.senac.PizzaWebBackend.model.Pizza;
import com.senac.PizzaWebBackend.repository.ClienteRepository;
import com.senac.PizzaWebBackend.repository.PedidoRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;

import static org.junit.jupiter.api.Assertions.assertEquals;

public class PedidoServiceTest {

    @Mock
    private PedidoRepository pedidoRepository;

    @Mock
    private ClienteRepository clienteRepository;

    @InjectMocks
    private PedidoService service;

    private Cliente cliente;

    @BeforeEach
    public void setUp() {
        MockitoAnnotations.openMocks(this);

        cliente = new Cliente(1L,"Testador", "Rua do Teste, 123");
    }

    @Test
    public void deveCalcularTotalCorretamenteParaUmaPizza() {
        Pedido pedido = new Pedido(cliente);
        Pizza pizza = new Pizza("Mussarela", 45.00);

        service.adicionarPizza(pedido, pizza);

        double totalCalculado = service.calcularTotal(pedido);
        double totalEsperado = 45.00;

        assertEquals(totalEsperado, totalCalculado, 0.001, "O total deve ser igual ao preço de uma pizza.");
    }

    @Test
    public void deveCalcularTotalCorretamenteParaVariasPizzas() {
        Pedido pedido = new Pedido(cliente);
        Pizza pizza1 = new Pizza("Calabresa", 30.00);
        Pizza pizza2 = new Pizza("Frango c/ Catupiry", 35.00);

        service.adicionarPizza(pedido, pizza1);
        service.adicionarPizza(pedido, pizza2);

        double totalCalculado = service.calcularTotal(pedido);
        double totalEsperado = 65.00;

        assertEquals(totalEsperado, totalCalculado, 0.001, "O total deve ser a soma das duas pizzas.");
    }
}