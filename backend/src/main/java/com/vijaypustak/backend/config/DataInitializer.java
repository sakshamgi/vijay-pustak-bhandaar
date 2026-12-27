package com.vijaypustak.backend.config;

import com.vijaypustak.backend.entity.*;
import com.vijaypustak.backend.repository.CategoryRepository;
import com.vijaypustak.backend.repository.CouponRepository;
import com.vijaypustak.backend.repository.ProductRepository;
import com.vijaypustak.backend.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

/**
 * Opt-in initializer (runs only when APP_SEED_ENABLED=true).
 * Never hardcodes admin credentials or shop contact details.
 */
@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private final AppProperties appProperties;
    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final CouponRepository couponRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(
            AppProperties appProperties,
            CategoryRepository categoryRepository,
            ProductRepository productRepository,
            CouponRepository couponRepository,
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {
        this.appProperties = appProperties;
        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
        this.couponRepository = couponRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (!appProperties.getSeed().isEnabled()) {
            return;
        }

        seedCategoriesIfEmpty();
        seedProductsIfEmpty();
        seedCouponsIfEmpty();
        bootstrapAdminFromEnv();
    }

    private void seedCategoriesIfEmpty() {
        if (categoryRepository.count() > 0) return;

        List<Category> categories = List.of(
                cat("school-books", "School Books", "NCERT, CBSE & UP Board",
                        "Textbooks, guides, and practice workbooks for Classes 1 to 12.", "/images/cat-school-books.jpg", "#3730A3", 1),
                cat("competitive-exam-books", "Competitive Exam Books", "SSC, Railways, UP Exams & More",
                        "Quantitative aptitude, reasoning, English, polity, and GK references.", "/images/cat-exam-books.jpg", "#0F766E", 2),
                cat("stationery", "Stationery", "Pens, Geometry & Essentials",
                        "Reliable daily writing instruments, exam kits, and desk essentials.", "/images/cat-stationery.jpg", "#B91C1C", 3),
                cat("notebooks", "Notebooks", "Registers, Hardcover & Spiral",
                        "Smooth ruled, unruled, and grid notebooks built for long study hours.", "/images/cat-notebooks.jpg", "#B45309", 4),
                cat("art-craft", "Art & Craft", "Colors, Brushes & Sketchbooks",
                        "Watercolors, oil pastels, highlighters, sketch pads, and craft supplies.", "/images/cat-art-craft.jpg", "#9D174D", 5),
                cat("office-supplies", "Office Supplies", "Files, Clips & Organizers",
                        "Arch files, binder clips, sticky notes, staplers, and desk organization.", "/images/cat-office-supplies.jpg", "#334155", 6)
        );
        categoryRepository.saveAll(categories);
        log.info("Seeded {} categories.", categories.size());
    }

    private void seedProductsIfEmpty() {
        if (productRepository.count() > 0) return;

        var school = categoryRepository.findById("school-books").orElseThrow();
        var exam = categoryRepository.findById("competitive-exam-books").orElseThrow();
        var stationery = categoryRepository.findById("stationery").orElseThrow();
        var notebooks = categoryRepository.findById("notebooks").orElseThrow();
        var art = categoryRepository.findById("art-craft").orElseThrow();
        var office = categoryRepository.findById("office-supplies").orElseThrow();

        List<Product> products = List.of(
                book("VPB-SCH-101", school, "NCERT Mathematics Textbook — Class 10", "Mathematics", "NCERT • English Medium",
                        "165.00", "145.00", "4.8", 64, 28, true, "Bestseller",
                        Map.of("bg", "#1E3A5F", "accent", "#F59E0B", "spine", "#12253E", "series", "CLASS X • CBSE / UP", "edition", "Latest Syllabus"),
                        "Complete Class 10 Mathematics textbook with solved examples and exercises.",
                        Map.of("Medium", "English", "Binding", "Paperback"),
                        List.of("ncert", "maths", "class 10", "cbse", "up board")),
                book("VPB-SCH-102", school, "NCERT Science Textbook — Class 10", "Science", "NCERT • English Medium",
                        "195.00", "170.00", "4.7", 52, 22, true, "Popular",
                        Map.of("bg", "#14532D", "accent", "#86EFAC", "spine", "#0B331B", "series", "CLASS X • TEXTBOOK", "edition", "Physics • Chem • Bio"),
                        "Comprehensive Class 10 Science textbook with diagrams and lab activities.",
                        Map.of("Medium", "English", "Binding", "Paperback"),
                        List.of("ncert", "science", "class 10")),
                book("VPB-SCH-103", school, "Samanya Hindi Vyakaran Evam Rachna — Class 12", "Hindi Vyakaran", "UP Board Reference Series",
                        "240.00", "185.00", "4.6", 39, 19, false, "Save 23%",
                        Map.of("bg", "#7C2D12", "accent", "#FDE68A", "spine", "#511C0A", "series", "CLASS XII • HINDI", "edition", "UP Board Guide"),
                        "Structured Hindi grammar, essays, and UP Board model questions.",
                        Map.of("Medium", "Hindi", "Board", "UP Board"),
                        List.of("hindi", "vyakaran", "up board", "class 12")),
                photo("VPB-SCH-104", school, "School Textbook & Geometry Combo Starter Pack", "School Starter", "Student Academic Bundle",
                        "580.00", "449.00", "4.8", 41, 14, true, "Value Pack", "/images/cat-school-books.jpg",
                        "Core reference books bundled with a sturdy metal geometry box.",
                        Map.of("Includes", "Books + Metal Compass Box"),
                        List.of("school", "bundle", "geometry")),
                book("VPB-EXM-201", exam, "Quantitative Aptitude for Competitive Examinations", "Quantitative Aptitude", "Academic Reference Edition",
                        "725.00", "520.00", "4.9", 118, 18, true, "Top Rated",
                        Map.of("bg", "#26235E", "accent", "#FBBF24", "spine", "#18163D", "series", "SSC • RAILWAY • BANK", "edition", "Revised Practice Ed."),
                        "Topic-wise shortcuts and practice exercises for SSC, Railways, and Banking.",
                        Map.of("Medium", "English", "Pages", "900+ pages"),
                        List.of("aptitude", "ssc", "railway", "banking", "competitive")),
                book("VPB-EXM-202", exam, "Indian Polity & Constitution Study Guide", "Indian Polity", "Civil Services & State PCS",
                        "850.00", "635.00", "4.9", 96, 12, true, "Bestseller",
                        Map.of("bg", "#134E4A", "accent", "#FCD34D", "spine", "#0B2F2C", "series", "UPSC • UPPSC • RO/ARO", "edition", "Comprehensive Ed."),
                        "Detailed constitutional framework coverage with revision tables.",
                        Map.of("Medium", "English", "TargetExams", "UPSC, UPPSC"),
                        List.of("polity", "constitution", "upsc", "uppsc")),
                book("VPB-EXM-203", exam, "Objective General English & Comprehension", "Objective English", "Exam Practice Series",
                        "495.00", "359.00", "4.6", 58, 25, false, "Save 27%",
                        Map.of("bg", "#881337", "accent", "#FDE68A", "spine", "#580B23", "series", "GRAMMAR & VOCAB", "edition", "1000+ Practice MCQs"),
                        "Grammar rules, vocabulary drills, and reading comprehension practice.",
                        Map.of("Medium", "English"),
                        List.of("english", "grammar", "mcq", "ssc")),
                photo("VPB-EXM-204", exam, "General Knowledge & Revision Tabs Study Set", "GK Revision Set", "Exam Prep Collection",
                        "460.00", "340.00", "4.7", 44, 16, true, "Exam Combo", "/images/cat-exam-books.jpg",
                        "Reference handbook bundle paired with neon highlighter and sticky page tabs.",
                        Map.of("Includes", "Reference Books + Tabs + Highlighter"),
                        List.of("gk", "tabs", "highlighter", "exam")),
                photo("VPB-STN-301", stationery, "Everyday Writing & Desk Stationery Kit", "Stationery Kit", "Classic School & Study Series",
                        "299.00", "225.00", "4.8", 73, 40, true, "Save 25%", "/images/cat-stationery.jpg",
                        "Gel pens, wooden pencils, eraser, sharpener, ruler, and safety scissors.",
                        Map.of("Pieces", "8 Essential Items"),
                        List.of("stationery", "pens", "pencils", "kit")),
                photo("VPB-STN-302", stationery, "Smooth-Flow Waterproof Gel Pen Pack (10 Pens)", "Gel Pen Pack (10)", "FineLine Writing Co.",
                        "150.00", "118.00", "4.7", 89, 65, false, "Bestseller", "/images/cat-stationery.jpg",
                        "Quick-drying smudge-free 0.5mm gel pens with matte grip barrels.",
                        Map.of("Quantity", "10 Pens (Blue Ink)"),
                        List.of("gel pen", "blue pen", "writing")),
                photo("VPB-NBK-401", notebooks, "Cloth-Bound Hardcover Ruled Notebook Pair (A5)", "Hardcover A5 Pair", "Heritage Paper Press",
                        "480.00", "365.00", "4.9", 61, 30, true, "Premium", "/images/cat-notebooks.jpg",
                        "Pair of stitched linen-textured hardcover journals with 192 ivory ruled pages.",
                        Map.of("Size", "A5", "PaperGSM", "90 GSM"),
                        List.of("notebook", "hardcover", "a5", "ruled")),
                book("VPB-NBK-402", notebooks, "Long Ruled Spiral Register — Pack of 6 (240 Pages)", "Spiral Register (6)", "Campus Line Stationery",
                        "450.00", "349.00", "4.7", 95, 44, true, "Save 22%",
                        Map.of("bg", "#312E81", "accent", "#E0E7FF", "spine", "#1E1B4B", "series", "PACK OF 6 • A4 SIZE", "edition", "240 Pages • 70 GSM"),
                        "Durable spiral-bound registers ideal for school and college lectures.",
                        Map.of("Quantity", "6 Registers", "PaperGSM", "70 GSM"),
                        List.of("register", "spiral", "notebook")),
                photo("VPB-ART-501", art, "Pastel Chisel Highlighters & Round Brush Set", "Pastel & Brush Set", "StudioHue Art Supplies",
                        "280.00", "215.00", "4.8", 54, 26, true, "Trending", "/images/cat-art-craft.jpg",
                        "Soft pastel highlighters paired with a fine wooden watercolor brush.",
                        Map.of("Includes", "3 Pastel Highlighters + 1 Brush"),
                        List.of("pastel", "highlighter", "brush", "art")),
                photo("VPB-OFC-601", office, "Brass Binder Clips, Paperclips & Wooden Ruler Set", "Brass Desk Set", "DeskCraft Essentials",
                        "350.00", "269.00", "4.9", 49, 24, true, "Save 23%", "/images/cat-office-supplies.jpg",
                        "Solid brass-finish binder clips, paperclips, push pins, and wooden ruler.",
                        Map.of("Finish", "Brushed Brass & Wood"),
                        List.of("office", "clips", "ruler", "desk"))
        );

        productRepository.saveAll(products);
        log.info("Seeded {} demonstration products.", products.size());
    }

    private void seedCouponsIfEmpty() {
        if (couponRepository.count() > 0) return;

        Coupon study10 = new Coupon();
        study10.setCode("STUDY10");
        study10.setDescription("10% off on orders of ₹500 or more");
        study10.setDiscountType(Coupon.DiscountType.percent);
        study10.setDiscountValue(new BigDecimal("10"));
        study10.setMinOrder(new BigDecimal("500"));
        study10.setMaxDiscount(new BigDecimal("200"));
        study10.setActive(true);

        Coupon welcome50 = new Coupon();
        welcome50.setCode("WELCOME50");
        welcome50.setDescription("Flat ₹50 off on orders of ₹300 or more");
        welcome50.setDiscountType(Coupon.DiscountType.flat);
        welcome50.setDiscountValue(new BigDecimal("50"));
        welcome50.setMinOrder(new BigDecimal("300"));
        welcome50.setMaxDiscount(new BigDecimal("50"));
        welcome50.setActive(true);

        couponRepository.saveAll(List.of(study10, welcome50));
        log.info("Seeded coupons STUDY10 and WELCOME50.");
    }

    private void bootstrapAdminFromEnv() {
        String email = appProperties.getSeed().getAdminEmail();
        String password = appProperties.getSeed().getAdminPassword();
        if (email == null || email.isBlank() || password == null || password.isBlank()) {
            return;
        }
        if (userRepository.existsByEmailIgnoreCase(email.trim())) {
            return;
        }
        User admin = new User();
        admin.setName(appProperties.getSeed().getAdminName());
        admin.setEmail(email.trim().toLowerCase());
        admin.setPasswordHash(passwordEncoder.encode(password));
        admin.setRole(Role.ADMIN);
        userRepository.save(admin);
        log.info("Bootstrapped ADMIN account from environment variable: {}", email.trim().toLowerCase());
    }

    private Category cat(String id, String name, String subtitle, String description,
                         String image, String color, int order) {
        Category c = new Category();
        c.setId(id);
        c.setSlug(id);
        c.setName(name);
        c.setSubtitle(subtitle);
        c.setDescription(description);
        c.setImageUrl(image);
        c.setAccentColor(color);
        c.setDisplayOrder(order);
        return c;
    }

    private Product book(String sku, Category category, String title, String shortTitle, String brand,
                         String mrp, String price, String rating, int reviews, int stock, boolean featured,
                         String badge, Map<String, String> coverTheme, String description,
                         Map<String, String> specs, List<String> tags) {
        Product p = new Product();
        p.setSku(sku);
        p.setCategory(category);
        p.setTitle(title);
        p.setShortTitle(shortTitle);
        p.setAuthorOrBrand(brand);
        p.setMrp(new BigDecimal(mrp));
        p.setPrice(new BigDecimal(price));
        p.setRating(new BigDecimal(rating));
        p.setReviewCount(reviews);
        p.setStock(stock);
        p.setFeatured(featured);
        p.setBadge(badge);
        p.setVisualType(Product.VisualType.book);
        p.setCoverTheme(coverTheme);
        p.setDescription(description);
        p.setSpecs(specs);
        p.setTags(tags);
        return p;
    }

    private Product photo(String sku, Category category, String title, String shortTitle, String brand,
                          String mrp, String price, String rating, int reviews, int stock, boolean featured,
                          String badge, String imageUrl, String description,
                          Map<String, String> specs, List<String> tags) {
        Product p = book(sku, category, title, shortTitle, brand, mrp, price, rating, reviews,
                stock, featured, badge, Map.of(), description, specs, tags);
        p.setVisualType(Product.VisualType.photo);
        p.setImageUrl(imageUrl);
        return p;
    }
}
