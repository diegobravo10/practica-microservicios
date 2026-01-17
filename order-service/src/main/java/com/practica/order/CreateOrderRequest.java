package com.practica.order;

import java.util.List;

public class CreateOrderRequest {
    public String cliente;
    public String destino;
    public List<DetalleRequest> detalles;

    public static class DetalleRequest {
        public Long productoId;
        public int cantidad;
    }
}
