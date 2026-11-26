package com.autharena.users;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface RoleRepository extends JpaRepository<Role, java.util.UUID> {
    Role findByName(Role.RoleName name);
}
