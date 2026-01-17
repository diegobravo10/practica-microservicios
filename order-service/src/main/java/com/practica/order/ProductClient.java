package com.practica.order;

import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import org.eclipse.microprofile.rest.client.inject.RegisterRestClient;

@RegisterRestClient(configKey = "product-api")
@Path("/products")
public interface ProductClient {

    @PUT
    @Path("/{id}/stock")
    Response updateStock(
            @PathParam("id") Long id,
            @QueryParam("quantity") int quantity
    );


}
