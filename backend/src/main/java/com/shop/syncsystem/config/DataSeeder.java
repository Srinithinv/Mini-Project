package com.shop.syncsystem.config;

import com.shop.syncsystem.model.Role;
import com.shop.syncsystem.model.User;
import com.shop.syncsystem.model.Branch;
import com.shop.syncsystem.model.Product;
import com.shop.syncsystem.model.Inventory;
import com.shop.syncsystem.repository.UserRepository;
import com.shop.syncsystem.repository.BranchRepository;
import com.shop.syncsystem.repository.ProductRepository;
import com.shop.syncsystem.repository.InventoryRepository;
import com.shop.syncsystem.repository.SaleRepository;
import com.shop.syncsystem.repository.StockTransferRepository;
import jakarta.persistence.EntityManager;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.transaction.support.TransactionTemplate;

@Configuration
public class DataSeeder {

    @Bean
    CommandLineRunner initDatabase(
            UserRepository repository, 
            BranchRepository branchRepo, 
            ProductRepository productRepo,
            InventoryRepository inventoryRepo,
            SaleRepository saleRepo,
            StockTransferRepository transferRepo,
            EntityManager entityManager,
            TransactionTemplate transactionTemplate) {
        return args -> transactionTemplate.execute(status -> {
            try {
                // Force clean slate for this project
                System.out.println("Cleaning up existing data for fresh start...");
                
                // Disable foreign key checks to wipe everything safely
                entityManager.createNativeQuery("SET FOREIGN_KEY_CHECKS = 0").executeUpdate();
                
                transferRepo.deleteAll();
                saleRepo.deleteAll();
                inventoryRepo.deleteAll();
                repository.deleteAll(); 
                branchRepo.deleteAll();
                productRepo.deleteAll();

                // Re-enable foreign key checks
                entityManager.createNativeQuery("SET FOREIGN_KEY_CHECKS = 1").executeUpdate();
                
                System.out.println("Seeding fresh data...");
            // Seed Branches First
            Branch main = branchRepo.save(new Branch(null, "Main Branch", "Chennai", "9876543210"));
            Branch erode = branchRepo.save(new Branch(null, "Erode Branch", "Erode", "9876543211"));

            // Seed Users with Branch Assignment
            // Admin (Global)
            repository.save(new User(null, "admin", "admin123", "admin@shop.com", Role.ADMIN, null));
            // Staff (Restricted to Erode Branch)
            repository.save(new User(null, "staff", "staff123", "staff@shop.com", Role.STAFF, erode));
            // Customer (Global)
            repository.save(new User(null, "customer", "customer123", "customer@shop.com", Role.CUSTOMER, null));
            
            // 60 Products Data Array
            String[][] productData = {
                // MOBILES (15)
                {"iPhone 15 Pro Max", "Mobiles", "Apple", "256GB, Titanium Black", "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9", "159900.0", "5"},
                {"Samsung Galaxy S24 Ultra", "Mobiles", "Samsung", "512GB, Titanium Gray", "https://images.unsplash.com/photo-1598327105666-5b89351cb315", "139999.0", "5"},
                {"Google Pixel 8 Pro", "Mobiles", "Google", "128GB, Obsidian", "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf", "106999.0", "8"},
                {"OnePlus 12", "Mobiles", "OnePlus", "16GB RAM, Flowy Emerald", "https://images.unsplash.com/photo-1533228100845-08145b01de14", "69999.0", "10"},
                {"iPhone 14", "Mobiles", "Apple", "128GB, Midnight", "https://images.unsplash.com/photo-1601784551446-20c9e07cd56e", "59900.0", "15"},
                {"Nothing Phone (2)", "Mobiles", "Nothing", "256GB, Dark Grey, Glyph Interface", "https://images.unsplash.com/photo-1585060544812-6b45742d762f", "44999.0", "10"},
                {"Xiaomi 14", "Mobiles", "Xiaomi", "12GB RAM, Jade Green, Leica Camera", "https://images.unsplash.com/photo-1580910051074-3eb694886505", "69999.0", "5"},
                {"Vivo X100 Pro", "Mobiles", "Vivo", "16GB RAM, Asteroid Black", "https://images.unsplash.com/photo-1546054454-aa26e2b734c7", "89999.0", "4"},
                {"Oppo Reno 11 Pro", "Mobiles", "Oppo", "256GB, Pearl White", "https://images.unsplash.com/photo-1523206489230-c012c64b2b48", "39999.0", "12"},
                {"iQOO 12 5G", "Mobiles", "iQOO", "12GB RAM, Legend Edition", "https://images.unsplash.com/photo-1592899677977-9c10ca588bbd", "52999.0", "8"},
                {"Samsung Galaxy Z Fold5", "Mobiles", "Samsung", "256GB, Phantom Black", "https://images.unsplash.com/photo-1556656793-08538906a9f8", "154999.0", "2"},
                {"Samsung Galaxy Z Flip5", "Mobiles", "Samsung", "256GB, Mint", "https://images.unsplash.com/photo-1565849904461-04a58ad377e0", "99999.0", "3"},
                {"Motorola Edge 40 Neo", "Mobiles", "Motorola", "12GB RAM, Caneel Bay", "https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2", "22999.0", "20"},
                {"Realme 12 Pro+", "Mobiles", "Realme", "256GB, Submarine Blue", "https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5", "29999.0", "15"},
                {"Poco X6 Pro", "Mobiles", "Poco", "256GB, Racing Yellow", "https://images.unsplash.com/photo-1565630986701-447541f715ea", "26999.0", "18"},

                // LAPTOPS (15)
                {"MacBook Pro M3 Max", "Laptops", "Apple", "36GB RAM, 1TB SSD, Space Black", "https://images.unsplash.com/photo-1517336714731-489689fd1ca8", "319900.0", "2"},
                {"MacBook Air M2", "Laptops", "Apple", "8GB RAM, 256GB SSD, Starlight", "https://images.unsplash.com/photo-1496181133206-80ce9b88a853", "99900.0", "10"},
                {"Dell XPS 15", "Laptops", "Dell", "Intel i7 13th Gen, 16GB, 512GB", "https://images.unsplash.com/photo-1531297172867-11e7ef16aa87", "185000.0", "4"},
                {"ThinkPad X1 Carbon Gen 11", "Laptops", "Lenovo", "Intel i7, 16GB RAM, 1TB SSD", "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed", "175000.0", "5"},
                {"Asus ROG Zephyrus G14", "Laptops", "Asus", "Ryzen 9, RTX 4060, 16GB RAM", "https://images.unsplash.com/photo-1593642632823-8f785ba67e45", "149990.0", "6"},
                {"HP Spectre x360", "Laptops", "HP", "Intel i7, 16GB RAM, OLED Touch", "https://images.unsplash.com/photo-1603302576837-37561b2e2302", "139999.0", "5"},
                {"Razer Blade 15", "Laptops", "Razer", "Intel i7, RTX 4070, 240Hz", "https://images.unsplash.com/photo-1611186871348-b1ce696e52c9", "249999.0", "2"},
                {"Lenovo Legion Pro 5i", "Laptops", "Lenovo", "Intel i7, RTX 4060, 16GB", "https://images.unsplash.com/photo-1498050108023-c5249f4df085", "134990.0", "8"},
                {"Acer Predator Helios Neo", "Laptops", "Acer", "Intel i7, RTX 4050, 16GB RAM", "https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2", "114990.0", "10"},
                {"MSI Stealth 16", "Laptops", "MSI", "Intel i7, RTX 4060, Studio Laptop", "https://images.unsplash.com/photo-1484788984921-03950022c9ef", "169990.0", "4"},
                {"Asus ZenBook 14X OLED", "Laptops", "Asus", "Intel i9 13th Gen, 16GB, 1TB", "https://images.unsplash.com/photo-1542393545-10f5cde2c810", "109990.0", "6"},
                {"LG Gram 17", "Laptops", "LG", "Intel i7, 16GB RAM, Ultra-Lightweight", "https://images.unsplash.com/photo-1554415707-6e8cfc93fe23", "125990.0", "5"},
                {"Microsoft Surface Laptop 5", "Laptops", "Microsoft", "13.5 inch, Intel i5, 8GB", "https://images.unsplash.com/photo-1541807084-5c52b6b3adef", "105999.0", "7"},
                {"HP Envy x360", "Laptops", "HP", "Ryzen 5, 16GB RAM, 2-in-1", "https://images.unsplash.com/photo-1504707748692-419802cf939d", "82999.0", "12"},
                {"Dell Inspiron 14", "Laptops", "Dell", "Intel i5 13th Gen, 16GB RAM", "https://images.unsplash.com/photo-1542831371-29b0f74f9713", "64990.0", "15"},

                // TABLETS (15)
                {"iPad Pro M2 12.9\"", "Tablets", "Apple", "256GB, Wi-Fi + Cellular, Space Grey", "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0", "127900.0", "4"},
                {"iPad Air M1", "Tablets", "Apple", "64GB, Wi-Fi, Blue", "https://images.unsplash.com/photo-1561154464-82e9adf32764", "54900.0", "12"},
                {"iPad mini 6", "Tablets", "Apple", "64GB, Wi-Fi, Purple", "https://images.unsplash.com/photo-1589739900243-4b52cd9b104e", "49900.0", "10"},
                {"Samsung Galaxy Tab S9 Ultra", "Tablets", "Samsung", "256GB, Graphite, S-Pen", "https://images.unsplash.com/photo-1611565429864-11e298e16942", "108999.0", "5"},
                {"Samsung Galaxy Tab S9+", "Tablets", "Samsung", "256GB, Beige", "https://images.unsplash.com/photo-1583394838336-acd977736f90", "90999.0", "6"},
                {"Samsung Galaxy Tab A9+", "Tablets", "Samsung", "64GB, Wi-Fi, Graphite", "https://images.unsplash.com/photo-1558882224-dda166733046", "20999.0", "20"},
                {"OnePlus Pad", "Tablets", "OnePlus", "128GB, Halo Green, 144Hz", "https://images.unsplash.com/photo-1502514275095-236b2816f1d2", "37999.0", "15"},
                {"Xiaomi Pad 6", "Tablets", "Xiaomi", "256GB, Mist Blue, Snapdragon 870", "https://images.unsplash.com/photo-1596742578443-7682ef5251cd", "28999.0", "18"},
                {"Lenovo Tab P12", "Tablets", "Lenovo", "12.7 inch, 8GB RAM, 256GB", "https://images.unsplash.com/photo-1525598912003-663126343e1f", "34999.0", "12"},
                {"Google Pixel Tablet", "Tablets", "Google", "128GB, Porcelain, Charging Speaker Dock", "https://images.unsplash.com/photo-1605647540924-852290f6b0d5", "49999.0", "8"},
                {"Microsoft Surface Pro 9", "Tablets", "Microsoft", "Intel i5, 8GB RAM, 256GB SSD", "https://images.unsplash.com/photo-1533036437936-d24ebf239088", "105999.0", "6"},
                {"Realme Pad 2", "Tablets", "Realme", "128GB, Wi-Fi + 4G, Inspiration Green", "https://images.unsplash.com/photo-1507206130118-b5907f817163", "19999.0", "25"},
                {"Nokia T21", "Tablets", "Nokia", "64GB, Charcoal Grey", "https://images.unsplash.com/photo-1566838308355-6b58607a9b0c", "17999.0", "20"},
                {"Honor Pad 9", "Tablets", "Honor", "256GB, Space Gray, 12.1 inch 120Hz", "https://images.unsplash.com/photo-1587840171670-8b850147752e", "24999.0", "15"},
                {"Lenovo Yoga Tab 11", "Tablets", "Lenovo", "128GB, Storm Grey", "https://images.unsplash.com/photo-1594921935639-650a12e3e566", "29999.0", "10"},

                // ACCESSORIES (15)
                {"Sony WH-1000XM5", "Accessories", "Sony", "Wireless Noise Cancelling Headphones", "https://images.unsplash.com/photo-1505740420928-5e560c06d30e", "29990.0", "15"},
                {"AirPods Pro (2nd Gen)", "Accessories", "Apple", "MagSafe Charging Case (USB-C)", "https://images.unsplash.com/photo-1588423770670-45999ab2492d", "24900.0", "25"},
                {"Logitech MX Master 3S", "Accessories", "Logitech", "Wireless Performance Mouse", "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46", "10995.0", "20"},
                {"Keychron K2 V2", "Accessories", "Keychron", "Wireless Mechanical Keyboard", "https://images.unsplash.com/photo-1511467687858-23d96c32e4ae", "7500.0", "18"},
                {"Apple Watch Ultra 2", "Accessories", "Apple", "Titanium Case with Alpine Loop", "https://images.unsplash.com/photo-1434493789847-2f02dc6ca35d", "89900.0", "8"},
                {"Samsung Galaxy Watch 6 Classic", "Accessories", "Samsung", "47mm, Silver, Rotating Bezel", "https://images.unsplash.com/photo-1546868871-7041f2a55e12", "42999.0", "12"},
                {"Bose QuietComfort Ultra", "Accessories", "Bose", "Premium Noise Cancelling Headphones", "https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb", "35900.0", "10"},
                {"Garmin Fenix 7 Pro", "Accessories", "Garmin", "Solar Multisport Smartwatch", "https://images.unsplash.com/photo-1505236273191-1dce886b01e9", "74990.0", "5"},
                {"Anker 737 Power Bank", "Accessories", "Anker", "24000mAh, 140W Fast Charging", "https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5", "14999.0", "20"},
                {"Belkin MagSafe 3-in-1", "Accessories", "Belkin", "Wireless Charging Stand for Apple", "https://images.unsplash.com/photo-1612444530582-fc66183b16f7", "12999.0", "15"},
                {"Apple Magic Keyboard", "Accessories", "Apple", "White, iPad Pro 11-inch", "https://images.unsplash.com/photo-1585565804112-f201f68c48b4", "29900.0", "10"},
                {"Logitech MX Keys Mini", "Accessories", "Logitech", "Minimalist Wireless Illuminated Keyboard", "https://images.unsplash.com/photo-1512314889357-e157c22f938d", "9995.0", "20"},
                {"Samsung Galaxy Buds2 Pro", "Accessories", "Samsung", "Active Noise Cancelling, Bora Purple", "https://images.unsplash.com/photo-1590845947376-2638caa89309", "15999.0", "25"},
                {"Nothing Ear (2)", "Accessories", "Nothing", "Hi-Res Audio, Transparent Design", "https://images.unsplash.com/photo-1587829741301-dc798b83add3", "9999.0", "30"},
                {"Spigen Tough Armor Case", "Accessories", "Spigen", "Extreme Protection for iPhone 15 Pro Max", "https://images.unsplash.com/photo-1592899677977-9c10ca588bbd", "2999.0", "50"}
            };

            int index = 0;
            for (String[] p : productData) {
                Product savedProduct = productRepo.save(new Product(null, p[0], p[1], p[2], p[3], p[4], Double.parseDouble(p[5]), Integer.parseInt(p[6])));
                
                // Create mixed stock scenarios to demonstrate cross-branch functionality
                if (index % 5 == 0) {
                    // Scenario 1: Out of stock in Main, Available in Erode (Cross-Branch trigger)
                    inventoryRepo.save(new Inventory(null, savedProduct, main, 0));
                    inventoryRepo.save(new Inventory(null, savedProduct, erode, 20));
                } else if (index % 5 == 1) {
                    // Scenario 2: Available in Main, Out of stock in Erode (Cross-Branch trigger)
                    inventoryRepo.save(new Inventory(null, savedProduct, main, 25));
                    inventoryRepo.save(new Inventory(null, savedProduct, erode, 0));
                } else if (index % 5 == 2) {
                    // Scenario 3: Completely Out of Stock everywhere
                    inventoryRepo.save(new Inventory(null, savedProduct, main, 0));
                    inventoryRepo.save(new Inventory(null, savedProduct, erode, 0));
                } else {
                    // Scenario 4: Available in both branches
                    inventoryRepo.save(new Inventory(null, savedProduct, main, 50));
                    inventoryRepo.save(new Inventory(null, savedProduct, erode, 30));
                }
                index++;
            }
            
                System.out.println("Fresh data seeded successfully!");
            } catch (Exception e) {
                System.err.println("Error during database seeding: " + e.getMessage());
                e.printStackTrace();
            }
            return null;
        });
    }
}
