package com.senac.PizzaWebBackend.service;

import com.senac.PizzaWebBackend.model.Cliente;
import com.senac.PizzaWebBackend.model.Pedido;
import com.senac.PizzaWebBackend.model.Pizza;
import com.senac.PizzaWebBackend.repository.ClienteRepository;
import com.senac.PizzaWebBackend.repository.PedidoRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class PedidoService {

    private final PedidoRepository pedidoRepository;
    private final ClienteRepository clienteRepository;

    @Autowired
    public PedidoService(PedidoRepository pedidoRepository, ClienteRepository clienteRepository) {
        this.pedidoRepository = pedidoRepository;
        this.clienteRepository = clienteRepository;
    }

    public void adicionarPizza(Pedido pedido, Pizza pizza) {
        pedido.adicionarPizza(pizza);
    }

    public double calcularTotal(Pedido pedido) {
        return pedido.getPizzas().stream()
                .mapToDouble(Pizza::getPreco)
                .sum();
    }

    public Pedido salvarPedido(Pedido pedido) {
        return pedidoRepository.save(pedido);
    }

    public Pedido processarEsalvarPedido(Pedido pedido) {

        if (pedido.getPizzas() == null || pedido.getPizzas().isEmpty()) {
            throw new IllegalArgumentException("O pedido deve conter pelo menos uma pizza para ser finalizado.");
        }

        Cliente clienteRecebido = pedido.getCliente();
        Cliente clienteExistente = null;

        if (clienteRecebido != null && clienteRecebido.getNome() != null) {
            clienteExistente = clienteRepository.findByNome(clienteRecebido.getNome());
        }

        if (clienteExistente != null) {
            pedido.setCliente(clienteExistente);

        } else if (clienteRecebido != null) {

        } else {
            throw new IllegalArgumentException("O pedido deve estar associado a um cliente válido.");
        }

        double totalCalculado = this.calcularTotal(pedido);

        return pedidoRepository.save(pedido);
    }
}
