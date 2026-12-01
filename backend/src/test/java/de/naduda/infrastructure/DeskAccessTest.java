package de.naduda.infrastructure;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.Map;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.HttpMethod;
import org.springframework.web.bind.annotation.RequestMethod;
import org.springframework.web.method.HandlerMethod;
import org.springframework.web.servlet.mvc.method.RequestMappingInfo;
import org.springframework.web.servlet.mvc.method.annotation.RequestMappingHandlerMapping;

import de.naduda.IntegrationTest;
import de.naduda.infrastructure.web.DeskApi;

/** The quest desk's API and the public API never mix, and the desk's is closed to strangers. */
class DeskAccessTest extends IntegrationTest {

    @Autowired
    @Qualifier("requestMappingHandlerMapping")
    private RequestMappingHandlerMapping routes;

    @Test
    void exactlyTheRoutesUnderApiAdminBelongToTheDesk() {
        for (Map.Entry<RequestMappingInfo, HandlerMethod> route : routes.getHandlerMethods().entrySet()) {
            boolean ofTheDesk = route.getValue().getBeanType().isAnnotationPresent(DeskApi.class);
            for (String address : route.getKey().getPatternValues()) {
                if (address.startsWith("/api/")) {
                    assertThat(address.startsWith("/api/admin/")).as(route.getValue() + " at " + address).isEqualTo(ofTheDesk);
                }
            }
        }
    }

    @Test
    void noRouteOfTheDeskAnswersWithoutSigningIn() {
        int checked = 0;
        for (Map.Entry<RequestMappingInfo, HandlerMethod> route : routes.getHandlerMethods().entrySet()) {
            for (String address : route.getKey().getPatternValues()) {
                if (!address.startsWith("/api/admin/")) {
                    continue;
                }
                String concrete = address.replaceAll("\\{[^}]+}", "1");
                for (RequestMethod method : route.getKey().getMethodsCondition().getMethods()) {
                    assertThat(mvc.method(HttpMethod.valueOf(method.name())).uri(concrete)).as(method + " " + address).hasStatus(401);
                    checked++;
                }
            }
        }
        assertThat(checked).as("routes of the desk that were tried").isGreaterThan(15);
    }
}
