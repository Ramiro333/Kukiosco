package com.kukiosco.service;

import com.kukiosco.model.Provider;
import com.kukiosco.repository.ProviderRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class ProviderService {

    private final ProviderRepository providerRepository;

    public ProviderService(ProviderRepository providerRepository) {
        this.providerRepository = providerRepository;
    }

    public List<Provider> findAll() {
        return providerRepository.findAll();
    }

    public Optional<Provider> findById(Long id) {
        return providerRepository.findById(id);
    }

    public Provider save(Provider provider) {
        validateProvider(provider);
        return providerRepository.save(provider);
    }

    public void deleteById(Long id) {
        if (!providerRepository.existsById(id)) {
            throw new IllegalArgumentException("Provider not found with id: " + id);
        }
        providerRepository.deleteById(id);
    }

    public List<Provider> findActiveProviders() {
        return providerRepository.findByActiveTrue();
    }

    private void validateProvider(Provider provider) {
        if (provider.getName() == null || provider.getName().trim().isEmpty()) {
            throw new IllegalArgumentException("Provider name cannot be empty");
        }
        if (provider.getCbu() != null && !provider.getCbu().isEmpty()) {
            if (providerRepository.existsByCbu(provider.getCbu())) {
                Optional<Provider> existing = providerRepository.findByCbu(provider.getCbu());
                if (existing.isPresent() && !existing.get().getId().equals(provider.getId())) {
                    throw new IllegalArgumentException("Provider with this CBU already exists");
                }
            }
        }
    }
}
