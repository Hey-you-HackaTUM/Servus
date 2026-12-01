package de.naduda.infrastructure;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.Map;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.web.method.HandlerMethod;
import org.springframework.web.servlet.mvc.method.RequestMappingInfo;
import org.springframework.web.servlet.mvc.method.annotation.RequestMappingHandlerMapping;

import de.naduda.IntegrationTest;
import de.naduda.infrastructure.web.AdminOnly;

/** The quest desk's API and the public API never mix: what is under /api/admin exists only in the admin app. */
class AdminSeparationTest extends IntegrationTest {

    @Autowired
    @Qualifier("requestMappingHandlerMapping")
    private RequestMappingHandlerMapping routes;

    @Test
    void exactlyTheRoutesUnderApiAdminBelongToTheDesk() {
        for (Map.Entry<RequestMappingInfo, HandlerMethod> route : routes.getHandlerMethods().entrySet()) {
            boolean deskOnly = route.getValue().getBeanType().isAnnotationPresent(AdminOnly.class);
            for (String address : route.getKey().getPatternValues()) {
                if (address.startsWith("/api/")) {
                    assertThat(address.startsWith("/api/admin/") || address.equals("/api/admin"))
                            .as(route.getValue() + " at " + address).isEqualTo(deskOnly);
                }
            }
        }
    }
}
