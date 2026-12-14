package com.gmak.controller;

import org.junit.runner.RunWith;
import org.junit.runners.Suite;

/**
 * Master JUnit 4 Test Suite executing all GMAK Store controller tests.
 */
@RunWith(Suite.class)
@Suite.SuiteClasses({
    AuthControllerTest.class,
    ProductControllerTest.class,
    ReviewControllerTest.class,
    CompareControllerTest.class,
    CartControllerTest.class,
    ContactControllerTest.class
})
public class GmakTestSuite {
}
