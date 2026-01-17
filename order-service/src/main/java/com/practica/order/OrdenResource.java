package com.practica.order;

import jakarta.transaction.Transactional;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import java.util.List;
import jakarta.inject.Inject;
import jakarta.ws.rs.core.Response;
import org.eclipse.microprofile.rest.client.inject.RestClient;

@Path("/ordenes")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class OrdenResource {

    @Inject
    OrdenRepository ordenRepository;

    @Inject
    @RestClient
    ProductClient productClient;

    @Inject
    @RestClient
    ShippingClient shippingClient;

    @GET
    public List<Orden> getAllOrders() {
        return ordenRepository.findAll();
    }

    @POST
    @Transactional
    public Response createOrder(CreateOrderRequest request) {

        // Validaciones básicas
        if (request.detalles == null || request.detalles.isEmpty()) {
            return Response.status(400).entity("La orden debe tener al menos un producto").build();
        }

        // Crear orden
        Orden orden = new Orden();
        orden.setCliente(request.cliente);
        orden.setDestino(request.destino);
        orden.setEstado("CREADA");

        // Construir detalles
        for (CreateOrderRequest.DetalleRequest d : request.detalles) {

            if (d.cantidad <= 0) {
                return Response.status(400).entity("Cantidad inválida").build();
            }

            DetalleOrden detalle = new DetalleOrden();
            detalle.setProductoId(d.productoId);
            detalle.setCantidad(d.cantidad);
            detalle.setOrden(orden);          // 🔑 CLAVE
            orden.getDetalles().add(detalle);

            // Descontar stock por producto
            productClient.updateStock(
                    d.productoId,
                    d.cantidad
            );
        }

        // Calcular envío (solo IDs de productos)
        List<Long> productosIds = request.detalles
                .stream()
                .map(d -> d.productoId)
                .toList();

        ShippingResponse shipping = shippingClient.calculate(
                new ShippingRequest(productosIds, request.destino)
        );

        //Calcular costo envio
        orden.setCostoEnvio(shipping.shipping_cost);

        // Guardar orden + detalles
        ordenRepository.save(orden);

        return Response.status(Response.Status.CREATED).entity(orden).build();
    }

}

