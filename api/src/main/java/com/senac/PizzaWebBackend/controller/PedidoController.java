package com.senac.PizzaWebBackend.controller;

import com.senac.PizzaWebBackend.model.Pedido;
import com.senac.PizzaWebBackend.service.PedidoService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@CrossOrigin(origins = "*")
@RequestMapping("/pedidos")
public class PedidoController {

    private final PedidoService pedidoService;

    @Autowired
    public PedidoController(PedidoService pedidoService) {
        this.pedidoService = pedidoService;
    }

    @PostMapping
    public ResponseEntity<?> finalizarPedido(@RequestBody Pedido pedidoRequest) {
        try {
            Pedido pedidoSalvo = pedidoService.processarEsalvarPedido(pedidoRequest);
            return new ResponseEntity<>(pedidoSalvo, HttpStatus.CREATED);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (Exception e) {
            e.printStackTrace();
            return new ResponseEntity<>("Erro interno ao processar o pedido.", HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
}