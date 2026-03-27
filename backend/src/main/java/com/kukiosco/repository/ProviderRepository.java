package com.kukiosco.repository;

import com.kukiosco.model.Provider;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProviderRepository extends JpaRepository<Provider, Long> {
    
    Optional<Provider> findByName(String name);
    
    Optional<Provider> findByCbu(String cbu);
    
    boolean existsByCbu(String cbu);
    
    List<Provider> findByActiveTrue();
}
