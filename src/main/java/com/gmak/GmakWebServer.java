package com.gmak;

import com.gmak.controller.ContactController;
import com.gmak.controller.ProductController;
import com.gmak.model.ActionResult;
import com.gmak.model.Product;
import com.gmak.model.Showroom;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Embedded Java HTTP Server for GMAK Gaming Gear Store.
 * Serves static web pages (HTML/CSS/JS/Assets) and REST API endpoints backed by Java Controllers.
 */
public class GmakWebServer {
    private static final int DEFAULT_PORT = 8080;

    public static void main(String[] args) throws IOException {
        int port = DEFAULT_PORT;
        if (args.length > 0) {
            port = Integer.parseInt(args[0]);
        }

        Path webRoot = Paths.get("").toAbsolutePath();
        ProductController productController = new ProductController();
        ContactController contactController = new ContactController();

        HttpServer server = HttpServer.create(new InetSocketAddress(port), 0);

        server.createContext("/api/health", exchange -> {
            sendJson(exchange, 200, "{\"status\":\"UP\",\"app\":\"GMAK Gaming Gear Store\"}");
        });

        server.createContext("/api/products", exchange -> {
            String query = exchange.getRequestURI().getRawQuery();
            Map<String, String> params = parseQuery(query);
            List<Product> list = productController.filterAndSortProducts(
                params.getOrDefault("cat", "all"),
                params.getOrDefault("conn", "all"),
                params.getOrDefault("price", "all"),
                params.getOrDefault("q", ""),
                params.getOrDefault("sort", "default")
            );
            StringBuilder sb = new StringBuilder("[");
            for (int i = 0; i < list.size(); i++) {
                Product p = list.get(i);
                if (i > 0) sb.append(',');
                sb.append("{\"id\":\"").append(escapeJson(p.getId()))
                  .append("\",\"name\":\"").append(escapeJson(p.getName()))
                  .append("\",\"category\":\"").append(escapeJson(p.getCategory()))
                  .append("\",\"group\":\"").append(escapeJson(p.getGroup()))
                  .append("\",\"price\":").append(p.getPrice())
                  .append(",\"rating\":").append(p.getRating())
                  .append('}');
            }
            sb.append(']');
            sendJson(exchange, 200, sb.toString());
        });

        server.createContext("/api/showroom/nearest", exchange -> {
            Map<String, String> params = parseQuery(exchange.getRequestURI().getRawQuery());
            try {
                double lat = Double.parseDouble(params.getOrDefault("lat", "16.0544"));
                double lng = Double.parseDouble(params.getOrDefault("lng", "108.2022"));
                ActionResult<Showroom> res = contactController.findNearestShowroom(lat, lng);
                if (res.isSuccess()) {
                    Showroom s = res.getData();
                    String json = "{\"success\":true,\"message\":\"" + escapeJson(res.getMessage())
                        + "\",\"showroom\":{\"name\":\"" + escapeJson(s.getName())
                        + "\",\"address\":\"" + escapeJson(s.getAddress())
                        + "\",\"phone\":\"" + escapeJson(s.getPhone()) + "\"}}";
                    sendJson(exchange, 200, json);
                } else {
                    sendJson(exchange, 400, "{\"success\":false,\"message\":\"" + escapeJson(res.getMessage()) + "\"}");
                }
            } catch (NumberFormatException e) {
                sendJson(exchange, 400, "{\"success\":false,\"message\":\"Tọa độ không hợp lệ\"}");
            }
        });

        server.createContext("/", exchange -> serveStatic(exchange, webRoot));
        server.setExecutor(null);
        server.start();
        System.out.println("GMAK Gaming Gear Server running at http://localhost:" + port + "/welcome.html");
    }

    private static void serveStatic(HttpExchange exchange, Path webRoot) throws IOException {
        String rawPath = exchange.getRequestURI().getPath();
        if ("/".equals(rawPath)) {
            rawPath = "/index.html";
        }
        Path target = webRoot.resolve(rawPath.substring(1)).normalize();
        if (!target.startsWith(webRoot) || !Files.exists(target) || Files.isDirectory(target)) {
            byte[] notFound = "404 Not Found".getBytes(StandardCharsets.UTF_8);
            exchange.sendResponseHeaders(404, notFound.length);
            try (OutputStream os = exchange.getResponseBody()) {
                os.write(notFound);
            }
            return;
        }
        String contentType = detectContentType(target.getFileName().toString());
        byte[] bytes = Files.readAllBytes(target);
        exchange.getResponseHeaders().set("Content-Type", contentType);
        exchange.sendResponseHeaders(200, bytes.length);
        try (OutputStream os = exchange.getResponseBody()) {
            os.write(bytes);
        }
    }

    private static void sendJson(HttpExchange exchange, int status, String json) throws IOException {
        byte[] bytes = json.getBytes(StandardCharsets.UTF_8);
        exchange.getResponseHeaders().set("Content-Type", "application/json; charset=UTF-8");
        exchange.sendResponseHeaders(status, bytes.length);
        try (OutputStream os = exchange.getResponseBody()) {
            os.write(bytes);
        }
    }

    private static String detectContentType(String filename) {
        String lower = filename.toLowerCase();
        if (lower.endsWith(".html")) return "text/html; charset=UTF-8";
        if (lower.endsWith(".css")) return "text/css; charset=UTF-8";
        if (lower.endsWith(".js")) return "application/javascript; charset=UTF-8";
        if (lower.endsWith(".svg")) return "image/svg+xml";
        if (lower.endsWith(".png")) return "image/png";
        if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
        if (lower.endsWith(".ico")) return "image/x-icon";
        return "application/octet-stream";
    }

    private static Map<String, String> parseQuery(String query) {
        Map<String, String> map = new HashMap<>();
        if (query == null || query.isEmpty()) return map;
        for (String pair : query.split("&")) {
            int idx = pair.indexOf('=');
            if (idx > 0) {
                String k = URLDecoder.decode(pair.substring(0, idx), StandardCharsets.UTF_8);
                String v = URLDecoder.decode(pair.substring(idx + 1), StandardCharsets.UTF_8);
                map.put(k, v);
            }
        }
        return map;
    }

    private static String escapeJson(String s) {
        if (s == null) return "";
        return s.replace("\\", "\\\\").replace("\"", "\\\"");
    }
}
