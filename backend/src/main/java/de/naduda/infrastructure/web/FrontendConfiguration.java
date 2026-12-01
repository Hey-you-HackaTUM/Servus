package de.naduda.infrastructure.web;

import java.time.Duration;

import org.springframework.context.annotation.Configuration;
import org.springframework.core.io.FileSystemResource;
import org.springframework.http.CacheControl;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.ViewControllerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import de.naduda.infrastructure.config.NadudaProperties;
import lombok.RequiredArgsConstructor;

/**
 * Serves the built frontend (npm run build) next to the API. The frontend is one page that draws
 * every address itself: /challenges/coffee, /screen, a sticker's /coffee. So every address that is
 * neither a file of the frontend nor part of the API gets that page.
 */
@Configuration
@RequiredArgsConstructor
public class FrontendConfiguration implements WebMvcConfigurer {

    private static final String PAGE = "index.html";

    private final NadudaProperties properties;

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        String folder = properties.frontendDir().toAbsolutePath().normalize().toUri().toString();
        // the bundler gives these files a new name whenever their content changes, so they may be kept for a year
        registry.addResourceHandler("/assets/**").addResourceLocations(folder + "assets/")
                .setCacheControl(CacheControl.maxAge(Duration.ofDays(365)).cachePublic().immutable());
        registry.addResourceHandler("/**").addResourceLocations(folder)
                .setCacheControl(CacheControl.noCache())
                .resourceChain(true).addResolver(new FileOrPageResolver(new FileSystemResource(properties.frontendDir().resolve(PAGE))));
    }

    /** The address without any path is the page too; the handler above is only asked for paths. */
    @Override
    public void addViewControllers(ViewControllerRegistry registry) {
        registry.addViewController("/").setViewName("forward:/" + PAGE);
    }
}
