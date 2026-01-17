package com.practica.order;

import java.util.List;

public class ShippingRequest {
    public List<Long> product_ids;
    public String destination;

    public ShippingRequest() {}

    public ShippingRequest(List<Long> product_ids, String destination) {
        this.product_ids = product_ids;
        this.destination = destination;
    }
}
