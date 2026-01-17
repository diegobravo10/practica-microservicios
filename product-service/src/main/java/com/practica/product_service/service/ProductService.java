package com.practica.product_service.service;

import com.practica.product_service.model.Product;
import com.practica.product_service.repository.ProductRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class ProductService {
    private final ProductRepository repository;

    public ProductService(ProductRepository repository) {
        this.repository = repository;
    }

    public List<Product> findAll() {
        return repository.findAll();
    }

    public Optional<Product> findById(Long id) {
        return repository.findById(id);
    }

    public Product save(Product product) {
        return repository.save(product);
    }

    public boolean updateStock(Long id, int quantity) {
        return repository.findById(id).map(product -> {
            if (product.getStock() >= quantity) {
                product.setStock(product.getStock() - quantity);
                repository.save(product);
                return true;
            }
            return false;
        }).orElse(false);
    }

    public boolean addStock(Long id, int quantity) {
        return repository.findById(id).map(product -> {
            product.setStock(product.getStock() + quantity);
            repository.save(product);
            return true;
        }).orElse(false);
    }

}
