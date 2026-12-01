package de.naduda.infrastructure.web;

import java.io.IOException;

import org.springframework.core.io.Resource;
import org.springframework.web.servlet.resource.PathResourceResolver;

import lombok.RequiredArgsConstructor;

/** Finds the file that was asked for, or the frontend's page for an address the frontend draws itself. */
@RequiredArgsConstructor
class FileOrPageResolver extends PathResourceResolver {

    private final Resource page;

    @Override
    protected Resource getResource(String path, Resource location) throws IOException {
        Resource file = super.getResource(path, location);
        if (file != null) {
            return file;
        }
        boolean ownAddress = !path.startsWith("api/") && !path.contains(".");
        return ownAddress && page.isReadable() ? page : null;
    }
}
