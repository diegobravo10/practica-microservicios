package com.practica.product_service.controller;

import com.practica.product_service.model.Product;
import com.practica.product_service.service.ProductService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/products")
public class ProductController {
    private final ProductService service;

    public ProductController(ProductService service) {
        this.service = service;
    }

    @GetMapping
    public List<Product> getAll() {
        return service.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Product> getById(@PathVariable Long id) {
        return service.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public Product create(@RequestBody Product product) {
        return service.save(product);
    }

    @PutMapping("/{id}/stock")
    public ResponseEntity<?> updateStock(
            @PathVariable Long id,
            @RequestParam int quantity) {

        boolean updated = service.updateStock(id, quantity);
        if (updated) {
            return ResponseEntity.ok().build();
        }
        return ResponseEntity.badRequest().body("Stock insuficiente o producto no existe");
    }

    @PutMapping("/{id}/stock/add")
    public ResponseEntity<?> addStock(
            @PathVariable Long id,
            @RequestParam int quantity) {

        if (quantity <= 0) {
            return ResponseEntity.badRequest().body("La cantidad debe ser mayor a 0");
        }

        boolean updated = service.addStock(id, quantity);
        return updated
                ? ResponseEntity.ok().build()
                : ResponseEntity.notFound().build();
    }

}
