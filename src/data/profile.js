/* ────────────────────────────────────────────────────────────────────────────
   EVERYTHING THE SITE SAYS LIVES IN THIS FILE.
   Edit text, links, projects or numbers here. Components and animations read
   from it, so you never need to touch motion code to update content.

   Facts below were checked against the résumé and the public repos on
   github.com/Anuj1143 (pom.xml / package.json / source files), Nov 2026.
   ──────────────────────────────────────────────────────────────────────────── */

const BASE = import.meta.env.BASE_URL; // "./" so the build works on any host / sub-path

export const profile = {
  first: "Anuj",
  last: "Mourya",
  name: "Anuj Mourya",
  initials: "AM",
  role: "Full Stack Java Developer",
  location: "Lucknow, India",
  timezone: "Asia/Kolkata",
  tzLabel: "IST",
  availability: "Open to full-time roles",
  email: "aanujmaurya8127@gmail.com",
  // Set `phone` to null if you'd rather not show it publicly.
  phone: { label: "+91 81270 71885", href: "tel:+918127071885" },
  resume: `${BASE}Anuj_Mourya_Resume.pdf`,
  photo: `${BASE}anuj.jpg`,
  host: "anuj1143.github.io", // shown in the playful HTTP snippets
  socials: [
    { label: "GitHub", handle: "@Anuj1143", href: "https://github.com/Anuj1143" },
    { label: "LinkedIn", handle: "in/anuj-mourya", href: "https://www.linkedin.com/in/anuj-mourya-0566121b3" },
  ],
  heroCaption: ["Full-stack developer —", "Java, Spring Boot & React"],
  intro:
    "I build secure, end-to-end web apps — from the Spring Security filter chain to the React screen that calls it.",
};

export const nav = [
  { id: "about", label: "About" },
  { id: "lifecycle", label: "Request" },
  { id: "work", label: "Work" },
  { id: "stack", label: "Stack" },
  { id: "contact", label: "Contact" },
];

/* Spring-Boot-style startup log shown by the preloader. */
export const bootLog = [
  "Starting PortfolioApplication v2026.11 using Java 21",
  'No active profile set, falling back to default profile: "recruiter"',
  "Tomcat initialized with port 8080 (http)",
  "SecurityFilterChain ready: JwtAuthenticationFilter, OAuth2LoginAuthenticationFilter",
  "Mapped GET /about · TRACE /request · GET /projects · POST /contact",
  "HikariPool-1 - Start completed. Loaded 3 featured projects, 11 repositories",
  "Started PortfolioApplication in 1.84 seconds",
];

export const marquee = {
  rowA: ["Java 21", "Spring Boot", "Spring Security", "JWT", "OAuth2", "Spring Data JPA", "Hibernate", "MySQL", "REST APIs", "Swagger"],
  rowB: ["React", "TypeScript", "Axios", "Zustand", "Tailwind CSS", "Bootstrap", "AWS S3", "Docker", "Flutter", "Firebase"],
};

export const about = {
  // Strings render as-is; { em } segments render in the italic serif.
  statement: [
    "I build the ",
    { em: "whole" },
    " request — the schema it reads, the filter chain that ",
    { em: "guards" },
    " it, and the React screen that sends it. I care about auth done properly, APIs that fail ",
    { em: "predictably" },
    ", and code the next developer can follow.",
  ],
  details:
    "Today that means Java 21 and Spring Boot on the server, React and TypeScript in the browser, MySQL underneath, and Flutter when it needs to live on a phone. I'm looking for a fast-moving team where I can own features from database to UI.",
  stats: [
    { value: 98, label: "LeetCode problems solved in Java" },
    { value: 4, label: "Spring Boot backends on GitHub" },
    { value: 3, label: "React frontends built" },
    { value: 11, label: "public repositories" },
  ],
};

/* "Anatomy of a request": one real login request through the Auth App.
   Code is copied from the repo and only trimmed / re-wrapped for reading. */
export const lifecycle = {
  repo: "https://github.com/Anuj1143/Auth_App_Spring_Boot",
  request: { method: "POST", path: "/api/v1/auth/login" },
  response: { status: "200", text: "OK · TokenResponse" },
  steps: [
    {
      layer: "Client",
      tech: "React · TypeScript · Axios",
      title: "The request leaves the browser",
      body: "A shared Axios client attaches the access token to every call. When it expires, a response interceptor refreshes it once, queues the requests that failed meanwhile and replays them, so the user never sees a 401.",
      file: "auth-app-frontend/src/config/ApiClient.ts",
      code: `const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  withCredentials: true, // refresh token rides in a cookie
});

apiClient.interceptors.request.use((config) => {
  const accessToken = useAuth.getState().accessToken;
  if (accessToken) {
    config.headers.Authorization = \`Bearer \${accessToken}\`;
  }
  return config;
});
// 401 → refresh once, queue the rest, replay the original`,
    },
    {
      layer: "Security filter chain",
      tech: "Spring Security · JWT · OAuth2",
      title: "Every request proves who it is",
      body: "No server sessions. Public routes are open, admin routes need ROLE_ADMIN, Google and GitHub sign-in go through OAuth2, and a custom JwtAuthenticationFilter runs first: it accepts only access tokens, parses the claims and fills the SecurityContext.",
      file: "auth-app-backend/…/auth/config/SecurityConfig.java",
      code: `http.csrf(AbstractHttpConfigurer::disable)
    .cors(Customizer.withDefaults())
    .sessionManagement(sm ->
        sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
    .authorizeHttpRequests(auth -> auth
        .requestMatchers(AppConstant.AUTH_PUBLIC_URLS).permitAll()
        .requestMatchers(AppConstant.AUTH_ADMIN_URLS)
            .hasRole(AppConstant.ADMIN_ROLE)
        .anyRequest().authenticated())
    .oauth2Login(oauth2 -> oauth2.successHandler(successHandler))
    .addFilterBefore(jwtAuthenticationFilter,
        UsernamePasswordAuthenticationFilter.class);`,
    },
    {
      layer: "Controller",
      tech: "@RestController · DTO records",
      title: "HTTP in, a typed response out",
      body: "The controller authenticates the credentials, loads the user and rejects disabled accounts. A LoginRequest record comes in and a ResponseEntity<TokenResponse> goes out. JPA entities never leak into the API.",
      file: "auth-app-backend/…/auth/controllers/AuthController.java",
      code: `@PostMapping("/login")
public ResponseEntity<TokenResponse> login(
        @RequestBody LoginRequest loginRequest,
        HttpServletResponse response) {
    Authentication authenticate = authenticate(loginRequest);
    User user = userRepository.findByEmail(loginRequest.email())
        .orElseThrow(() ->
            new BadCredentialsException("Invalid Username or Password"));
    if (!user.isEnable()) {
        throw new DisabledException("User is disabled");
    }
    // …issue the token pair (next layer), then:
    return ResponseEntity.ok(tokenResponse);
}`,
    },
    {
      layer: "Service",
      tech: "JwtService · CookieService",
      title: "Tokens you can revoke",
      body: "Every refresh token gets a unique jti, saved with an expiry and a revoked flag, so a session can be killed on the server. The access token goes back in the body. The refresh token goes into a cookie whose HttpOnly, Secure and SameSite flags come from config.",
      file: "auth-app-backend/…/auth/controllers/AuthController.java",
      code: `String jti = UUID.randomUUID().toString();
var refreshTokenOb = RefreshToken.builder()
        .jti(jti)
        .user(user)
        .expiresAt(Instant.now()
            .plusSeconds(jwtService.getRefreshTtlSeconds()))
        .revoked(false)
        .build();
refreshTokenRepository.save(refreshTokenOb);

String accessToken = jwtService.generateAccessToken(user);
String refreshToken =
    jwtService.generateRefreshToken(user, refreshTokenOb.getJti());
cookieService.attachRefreshToken(response, refreshToken,
    (int) jwtService.getRefreshTtlSeconds());`,
    },
    {
      layer: "Repository",
      tech: "Spring Data JPA",
      title: "Queries from method names",
      body: "Repositories are plain interfaces, and Spring Data JPA derives the SQL from each method name. UUID primary keys mean user IDs can't be guessed or enumerated.",
      file: "auth-app-backend/…/auth/repositories/UserRepository.java",
      code: `public interface UserRepository
        extends JpaRepository<User, UUID> {

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);
}`,
    },
    {
      layer: "Database",
      tech: "MySQL · Hibernate",
      title: "Mapped, related, persisted",
      body: "Hibernate maps entities to MySQL tables. Users get UUID keys, a many-to-many link to roles, and a provider column that records whether the account is local, Google or GitHub. Config is split into dev, qa and prod profiles.",
      file: "auth-app-backend/…/auth/entities/User.java",
      code: `@Id
@GeneratedValue(strategy = GenerationType.UUID)
private UUID id;

@Enumerated(EnumType.STRING)
private Provider provider = Provider.LOCAL; // LOCAL · GOOGLE · GITHUB

@ManyToMany(fetch = FetchType.EAGER)
private Set<Role> roles = new HashSet<>();`,
    },
    {
      layer: "Response",
      tech: "ResponseEntity · @RestControllerAdvice",
      title: "…and back up the chain",
      body: "The TokenResponse is serialised to JSON and returned with a 200. If anything throws on the way (bad credentials, a disabled account, an expired OTP), one @RestControllerAdvice turns it into the same ApiError shape instead of a stack trace.",
      file: "auth-app-backend/…/exceptions/GlobalExceptionHandler.java",
      code: `@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler({ UsernameNotFoundException.class,
            BadCredentialsException.class,
            CredentialExpiredException.class,
            DisabledException.class })
    public ResponseEntity<ApiError> handleAuthException(
            Exception e, HttpServletRequest request) { … }
}

// ApiError(status, error, message, path, timeStamp)`,
    },
  ],
};

export const projects = [
  {
    id: "auth",
    index: "01",
    name: "Auth App",
    kind: "Full-stack authentication & authorization",
    year: "2026",
    summary:
      "A production-style auth system with short-lived JWT access tokens, revocable refresh tokens in cookies, OTP login with expiry and attempt limits, Google & GitHub sign-in, and role-based access for admins.",
    highlights: [
      "Stateless Spring Security with a custom JWT filter, @PreAuthorize admin routes and per-environment CORS",
      "Refresh tokens tracked by jti in MySQL; an Axios interceptor refreshes once and replays queued requests",
      "OTP generate → verify flow, Swagger / OpenAPI docs and dev · qa · prod profiles",
    ],
    stack: ["Java 21", "Spring Boot", "Spring Security", "JWT", "OAuth2", "JPA", "MySQL", "React", "TypeScript", "Zustand", "Tailwind"],
    links: [
      { label: "Backend", href: "https://github.com/Anuj1143/Auth_App_Spring_Boot/tree/main/auth-app-backend" },
      { label: "Frontend", href: "https://github.com/Anuj1143/Auth_App_Spring_Boot/tree/main/auth-app-frontend" },
    ],
    visual: "auth",
    theme: "paper",
  },
  {
    id: "foodies",
    index: "02",
    name: "Foodies",
    kind: "Cloud-integrated food ordering platform",
    year: "2026",
    summary:
      "One Spring Boot API behind two React apps: a customer storefront and an admin panel. Dish images are stored in AWS S3, carts and orders live in MySQL, and checkout runs through Razorpay with a server-side verify step.",
    highlights: [
      "REST resources for foods, cart and orders, including admin status updates (PATCH /api/orders/status/{id})",
      "Images uploaded from the admin panel are stored in AWS S3 through the API",
      "Storefront with Context API cart state, Axios services, Bootstrap UI and toasts",
    ],
    stack: ["Java 21", "Spring Boot", "Spring Security", "JWT", "JPA", "MySQL", "AWS S3", "Razorpay", "React", "Axios", "Bootstrap"],
    links: [
      { label: "API", href: "https://github.com/Anuj1143/foodies_App_Backend_Apis" },
      { label: "Storefront", href: "https://github.com/Anuj1143/foodies_App_User_Frontend" },
      { label: "Admin", href: "https://github.com/Anuj1143/Foodies_App_Admin_Frontend" },
    ],
    visual: "foodies",
    theme: "accent",
  },
  {
    id: "fitness",
    index: "03",
    name: "Fitness Monolith",
    kind: "Modular backend with clean layering",
    year: "2026",
    summary:
      "A layered Spring Boot monolith for logging workouts and generating recommendations. It's JWT-secured, documented with Swagger and packaged as a Docker image.",
    highlights: [
      "Activity logging with typed activity categories, plus recommendation endpoints by user and by activity",
      "Controller → service → repository layering with request/response DTOs and a global exception handler",
      "Dockerfile on eclipse-temurin:21-jre for a reproducible runtime",
    ],
    stack: ["Java 21", "Spring Boot", "Spring Security", "JWT", "JPA", "MySQL", "Swagger", "Docker"],
    links: [{ label: "Repository", href: "https://github.com/Anuj1143/fitness-monolith" }],
    visual: "fitness",
    theme: "ink",
  },
];

export const moreWork = [
  {
    name: "Billing Software",
    note: "In progress",
    desc: "Spring Boot + React billing app: category management with image uploads to AWS S3.",
    tags: ["Spring Boot", "AWS S3", "React"],
    year: "2026",
    href: "https://github.com/Anuj1143/Billing_Software_App",
  },
  {
    name: "Smart Grocery Tracker",
    desc: "Flutter app with Firebase Auth, Cloud Firestore and BLoC state: onboarding, sign-in flows and grocery lists.",
    tags: ["Flutter", "Firebase", "BLoC"],
    year: "2025",
    href: "https://github.com/Anuj1143/flutter_smart_grocery_tracker_app",
  },
  {
    name: "Weather App",
    desc: "Flutter weather app on the OpenWeather API. Search by city or use your current location.",
    tags: ["Flutter", "REST"],
    year: "2025",
    href: "https://github.com/Anuj1143/weather-app-flutter-android",
  },
  {
    name: "Currency Converter",
    desc: "Flutter currency converter with real-time conversion and one-tap swap.",
    tags: ["Flutter", "Dart"],
    year: "2025",
    href: "https://github.com/Anuj1143/flutter-currency-converter-app",
  },
  {
    name: "Spring Boot Projects",
    desc: "Seven Spring Boot mini-projects, including payments, event registration, a vaccination tracker and a car dealership.",
    tags: ["Java", "Spring Boot"],
    year: "2025",
    href: "https://github.com/Anuj1143/spring-boot-projects-collection",
  },
  {
    name: "DSA Questions",
    desc: "98 LeetCode problems solved in Java across 37 topics.",
    tags: ["Java", "DSA"],
    year: "2025–26",
    href: "https://github.com/Anuj1143/DSA_QUESTIONS",
  },
];

export const stack = {
  cards: [
    {
      id: "backend",
      size: "xl",
      title: "Backend",
      lead: "Java 21 + Spring",
      note: "Where most of my time goes: secure REST APIs, authentication flows and clean data models.",
      items:["Spring Boot", "Spring Security", "Spring Data JPA", "Hibernate", "JWT (jjwt)", "OAuth2 Client", "Bean Validation", "Lombok", "ModelMapper", "Swagger / OpenAPI"],
    },
    {
      id: "frontend",
      size: "wide",
      title: "Frontend",
      lead: "React",
      items: ["TypeScript", "React Router", "Axios", "Zustand", "Context API", "Tailwind CSS", "Bootstrap", "Framer Motion"],
    },
    { id: "data", size: "sm", title: "Data", lead: "MySQL", items: ["JPA / Hibernate", "Entity relationships", "Pagination & sorting"] },
    { id: "cloud", size: "sm", title: "Cloud & DevOps", lead: "AWS S3", items: ["Docker", "Maven", "Spring profiles"] },
    { id: "dsa", size: "wide", title: "Problem solving", lead: "98 solved", items: [] },
    { id: "mobile", size: "sm", title: "Mobile", lead: "Flutter", items: ["Dart", "Firebase Auth", "Firestore", "BLoC"] },
    { id: "tools", size: "sm", title: "Tools", lead: "IntelliJ IDEA", items: ["Git & GitHub", "Postman", "Maven"] },
  ],
  practices: ["Layered architecture", "MVC", "DTO pattern", "RBAC", "Stateless auth", "Global exception handling", "Bean Validation", "RESTful design", "Pagination & sorting"],
  dsa: {
    total: 98,
    topics: 37,
    top: [
      ["Array", 70],
      ["Hash Table", 29],
      ["String", 27],
      ["Two Pointers", 24],
      ["Sorting", 20],
      ["Math", 16],
      ["Dynamic Programming", 13],
      ["Binary Search", 13],
    ],
  },
};

export const experience = [
  {
    when: "2025 — Now",
    title: "Full-stack projects",
    org: "Independent · open source on GitHub",
    body: "Building and publishing Spring Boot APIs with React and Flutter clients: auth systems, ordering flows and cloud uploads.",
  },
  {
    when: "2025",
    title: "Bachelor of Computer Applications",
    org: "Shri Ramswaroop Memorial University, Lucknow",
    body: "Graduated with a CGPA of 7.48.",
  },
  {
    when: "Aug 2021 — Aug 2022",
    title: "Apprenticeship Trainee",
    org: "Hindustan Aeronautics Ltd. (HAL)",
    body: "Assisted with IT troubleshooting and the upkeep of enterprise systems.",
  },
];

export const certifications = [
  { name: "Introduction to Cloud Computing", by: "Coursera" },
  { name: "Technical Support Fundamentals", by: "Coursera" },
  { name: "Computer Operator & Programming Assistant", by: "ITI" },
];
