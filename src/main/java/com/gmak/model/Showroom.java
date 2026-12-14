package com.gmak.model;

/**
 * Showroom entity mirroring GMAK_SHOWROOMS in js/advanced.js.
 */
public class Showroom {
    private final String name;
    private final double lat;
    private final double lng;
    private final String address;
    private final String phone;

    public Showroom(String name, double lat, double lng, String address, String phone) {
        this.name = name;
        this.lat = lat;
        this.lng = lng;
        this.address = address;
        this.phone = phone;
    }

    public String getName() { return name; }
    public double getLat() { return lat; }
    public double getLng() { return lng; }
    public String getAddress() { return address; }
    public String getPhone() { return phone; }
}
