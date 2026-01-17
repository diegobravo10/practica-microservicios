package com.practica.order;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.persistence.EntityManager;
import jakarta.transaction.Transactional;
import java.util.List;

@ApplicationScoped
public class OrdenRepository {

    @Inject
    EntityManager em;

    @Transactional
    public void save(Orden orden) {
        em.persist(orden);
    }

    public List<Orden> findAll() {
        return em.createQuery("SELECT o FROM Orden o", Orden.class).getResultList();
    }

    public Orden findById(Long id) {
        return em.find(Orden.class, id);
    }
}
