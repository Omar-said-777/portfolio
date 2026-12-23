/**
 * Centralized Bilingual Translation Dictionary & Switcher (EN / AR)
 * Default: English (LTR). Persists user choice in localStorage.
 */
(function (window, document) {
    'use strict';

    var STORAGE_KEY = 'portfolio-lang';

    var TRANSLATIONS = {
        en: {
            meta: {
                title: 'Omar Said | Front-End Developer'
            },
            a11y: {
                skipToContent: 'Skip to main content',
                primaryNav: 'Primary navigation',
                footerNav: 'Footer navigation',
                toggleLanguage: 'Switch language to Arabic',
                toggleThemeDark: 'Switch to dark mode',
                toggleThemeLight: 'Switch to light mode',
                openMenu: 'Open navigation menu',
                closeMenu: 'Close navigation menu'
            },
            nav: {
                home: 'Home',
                about: 'About',
                education: 'Education',
                experience: 'Experience',
                skills: 'Skills',
                projects: 'Projects',
                testimonials: 'Testimonials',
                services: 'Services',
                pricing: 'Packages',
                contact: 'Get In Touch'
            },
            pricing: {
                label: 'PRICING',
                title: 'Packages',
                recommended: 'RECOMMENDED',
                cta: 'Start a Project',
                from: 'From',
                terms: 'Prices cover design and build only. Domain, hosting, stock photos and content writing are quoted separately.',
                landing: {
                    title: 'Landing Page',
                    delivery: 'Delivery in 2–4 days',
                    description: 'One focused page that presents your business and turns visitors into enquiries.',
                    feature1: 'One page, built mobile-first',
                    feature2: 'Contact form',
                    feature3: 'Delivered live on your domain',
                    feature4: 'Basic on-page SEO',
                    feature5: 'Two rounds of revisions'
                },
                business: {
                    title: 'Business Site',
                    delivery: 'Delivery in 4–7 days',
                    description: 'A full site for a business that needs room to grow: pages, structure, and a clear way to order or get in touch.',
                    feature1: '4-5 pages',
                    feature2: 'Menu or services structure',
                    feature3: 'WhatsApp ordering or contact',
                    feature4: 'SEO basics',
                    feature5: 'Two rounds of revisions'
                },
                custom: {
                    title: 'Custom Build',
                    delivery: 'Delivery in 1–2 weeks',
                    description: 'An app-like build with real functionality: dashboards, data, and features written for how you work.',
                    feature1: 'Built with React',
                    feature2: 'Dashboard or database',
                    feature3: 'Custom features',
                    feature4: 'Four rounds of revisions'
                },
                footerQuestion: 'Not sure which one fits?',
                footerDescription: 'Tell me about the project and I will point you to the right package. All prices are in EGP.',
                footerLink: 'Discuss a Project'
            },
            notFound: {
                title: 'Page Not Found',
                message: "We couldn't find the page you're looking for. It may have moved or no longer exists."
            },
            hero: {
                role: 'Front-End Developer',
                greeting: "I'm",
                headline: 'Crafting modern, responsive websites that elevate your business online.',
                intro:
                    'I design and engineer clean, fast, and accessible web interfaces with HTML5, CSS3, and JavaScript—helping businesses stand out with a refined digital presence.',
                ctaPrimary: "Let's Work Together",
                ctaSecondary: 'Explore My Projects',
                portraitAlt: 'Portrait of Omar Said, Front-End Developer'
            },
            pillars: {
                cleanCode: 'Clean Code',
                responsive: 'Responsive Design',
                modernUi: 'Modern UI',
                performance: 'Fast Performance'
            },
            about: {
                label: 'About Me',
                title: 'Front-End Developer focused on modern web experiences',
                bio1: "I'm a Front-End Developer who builds modern, responsive websites using HTML, CSS, and JavaScript.",
                bio2: 'I focus on clean and maintainable code, responsive web design, modern user interfaces, smooth user experiences, and strong performance and usability—creating websites that are simple, fast, and easy to use across every device.',
                focus1: 'Clean & Maintainable Code',
                focus2: 'Responsive Web Design',
                focus3: 'Modern User Interfaces',
                focus4: 'Smooth User Experiences',
                focus5: 'Performance & Usability',
                valueLabel: 'What I Value',
                valueTitle: 'Built for people, not just screens',
                valueQuote:
                    'I believe a good website should look great, work smoothly, and make it easy for users to find what they need.',
                approachLabel: 'Development Approach',
                step1Title: 'Understand the Goal',
                step1Desc: 'I first understand the business, the audience, and what the website needs to achieve.',
                step2Title: 'Build the Experience',
                step2Desc: 'I create a clean, responsive interface that works smoothly across different screen sizes.',
                step3Title: 'Refine & Deliver',
                step3Desc: 'I test the website, fix responsive issues, and make sure everything is ready to use.'
            },
            education: {
                label: 'Academic Background',
                title: 'Education',
                degreeBadge: 'Academic Foundation',
                field: 'Computer Science with Aviation Applications',
                university: 'Zagazig National University',
                specializationLabel: 'Specialization',
                specialization: 'Aviation Information Systems'
            },
            experience: {
                label: 'Practical Background',
                title: 'Experience',
                position: 'Front-End Developer',
                duration: 'Less than 1 year',
                summary:
                    'Hands-on practical experience delivering responsive websites, clean user interfaces, and freelance web projects.',
                resp1: 'Developing responsive websites',
                resp2: 'Building modern user interfaces using HTML, CSS, and JavaScript',
                resp3: 'Creating landing pages and business websites',
                resp4: 'Working on freelance and practical projects',
                resp5: 'Fixing layout and responsiveness issues',
                resp6: 'Improving website design and user experience',
                resp7: 'Writing clean and maintainable code'
            },
            skills: {
                label: 'My Skills',
                title: 'Technologies & Capabilities',
                catFrontend: 'Front-End Development',
                catTools: 'Tools & Version Control',
                catData: 'Programming & Data'
            },
            projects: {
                label: 'Featured Projects',
                title: 'Selected Works',
                liveDemo: 'Live Demo',
                viewAll: 'View All Projects',
                allTitle: 'All Projects',
                backHome: 'Back to Home',
                loadError: 'Projects could not be loaded. Please try again later.',
                restaurant: {
                    title: 'Restaurant Website – Mashwiyat Al Aseel',
                    alt: 'Mashwiyat Al Aseel restaurant website screenshot',
                    desc: 'A modern and responsive restaurant website featuring an interactive menu, elegant design, and easy WhatsApp ordering.'
                },
                cafe: {
                    title: 'Cafe Website',
                    alt: 'Cafe Website responsive web interface screenshot',
                    desc: 'The cafe features a curated coffee menu and a warm, inviting visual style, with clear opening hours and location details.'
                },
                digitalbank: {
                    title: 'Digital Bank Landing Page',
                    alt: 'Digital Bank Landing Page screenshot',
                    desc: 'A modern and responsive digital banking landing page featuring a clean interface, intuitive navigation, service highlights, latest articles, and a fully responsive layout optimized for all screen sizes.'
                },
                hotel: {
                    title: 'Hotel Booking Website',
                    alt: 'Hotel Booking Website preview screenshot',
                    desc: 'A premium hotel booking website with a fully responsive layout and smooth booking experience.'
                },
                leon: {
                    title: 'Leon Studio',
                    alt: 'Leon Studio digital agency landing page screenshot',
                    desc: 'A modern digital agency landing page focused on premium UI, animations and responsive design.'
                },
                kasper: {
                    title: 'Kasper',
                    alt: 'Kasper responsive business website screenshot',
                    desc: 'A responsive business website built from a professional Figma-inspired layout with clean UI.'
                },
                linkblog: {
                    title: 'Link Blog',
                    alt: 'Link Blog responsive reading website screenshot',
                    desc: 'A clean and responsive blog website designed for reading, content and modern typography.'
                }
            },
            testimonials: {
                label: 'Client Feedback',
                title: 'Testimonials',
                feedTitle: 'Approved Reviews',
                feedSubtitle: 'Verified feedback shared by clients and collaborators.',
                loading: 'Loading testimonials...',
                emptyTitle: 'No testimonials published yet',
                emptyDesc: 'Verified client reviews will appear here automatically once approved.',
                loadError: 'Unable to load testimonials right now. Please try again later.',
                formTitle: 'Share Your Experience',
                formDesc: 'Worked with me on a project? Leave your feedback below. Reviews are published after verification.',
                nameLabel: 'Client Name',
                namePlaceholder: 'Your full name',
                emailLabel: 'Email Address',
                emailPlaceholder: 'you@example.com',
                emailPrivacy: 'Your email address remains private and will never be displayed publicly.',
                messageLabel: 'Message',
                messagePlaceholder: 'Share your experience working together...',
                submit: 'Submit Testimonial',
                submitting: 'Submitting...',
                submitSuccess: 'Thank you! Your testimonial has been submitted and is awaiting approval.',
                submitNotConfigured:
                    'The testimonial backend is not configured yet. Please complete the Supabase setup in js/config.js.',
                submitRateLimit: 'Please wait a moment before submitting another testimonial.',
                submitError: 'Could not submit your testimonial right now. Please try again shortly.'
            },
            services: {
                label: 'What I Can Build',
                title: 'How I Can Help',
                cta: 'Discuss a Project',
                s1Title: 'Landing Pages',
                s1Desc: 'Build focused landing pages that clearly present businesses, products, and services.',
                s2Title: 'Responsive Websites',
                s2Desc: 'Build modern websites that work smoothly across mobile, tablet, and desktop screens.',
                s3Title: 'Website Fixes & Redesign',
                s3Desc: 'Improve existing websites by fixing responsiveness issues, layout problems, and outdated interfaces.'
            },
            contact: {
                label: 'Get In Touch',
                title: 'Need a website for your business?',
                intro: "Tell me what you need, and let's build something refined, responsive, and effective for your business.",
                emailLabel: 'Email',
                whatsappLabel: 'WhatsApp',
                whatsappCta: 'Message on WhatsApp',
                formTitle: 'Send a Message',
                formDesc: 'Share your project details and I will respond promptly.',
                nameLabel: 'Your Name',
                namePlaceholder: 'Your full name',
                formEmailLabel: 'Email Address',
                emailPlaceholder: 'you@example.com',
                subjectLabel: 'Subject',
                subjectPlaceholder: 'Landing page, responsive redesign, etc.',
                messageLabel: 'Project Details',
                messagePlaceholder: 'Tell me about your website goals, timeline, and requirements...',
                submit: 'Send Message',
                submitting: 'Sending...',
                submitSuccess: 'Thank you! Your message has been sent successfully.',
                submitNotConfigured:
                    'The contact form backend is not configured yet. Please contact me directly via Email or WhatsApp.',
                submitRateLimit: 'Please wait a moment before sending another message.',
                submitError: 'Unable to send your message right now. Please email me directly at os631496@gmail.com.'
            },
            validation: {
                nameRequired: 'Please enter your name (at least 2 characters).',
                emailRequired: 'Please enter a valid email address.',
                subjectRequired: 'Please enter a subject (at least 3 characters).',
                messageShort: 'Please enter a message of at least 10 characters.'
            },
            footer: {
                copy: '© 2026 Omar Said. All rights reserved.',
                backToTop: 'Back to top'
            }
        },

        ar: {
            meta: {
                title: 'Omar Said | مطوّر واجهات أمامية'
            },
            a11y: {
                skipToContent: 'الانتقال إلى المحتوى الرئيسي',
                primaryNav: 'القائمة الرئيسية',
                footerNav: 'روابط التذييل',
                toggleLanguage: 'التبديل إلى اللغة الإنجليزية',
                toggleThemeDark: 'التبديل إلى الوضع الداكن',
                toggleThemeLight: 'التبديل إلى الوضع الفاتح',
                openMenu: 'فتح قائمة التنقل',
                closeMenu: 'إغلاق قائمة التنقل'
            },
            nav: {
                home: 'الرئيسية',
                about: 'نبذة عني',
                education: 'التعليم',
                experience: 'الخبرة',
                skills: 'المهارات',
                projects: 'المشاريع',
                testimonials: 'آراء العملاء',
                services: 'الخدمات',
                pricing: 'الباقات',
                contact: 'تواصل معي'
            },
            pricing: {
                label: 'الأسعار',
                title: 'الباقات',
                recommended: 'موصى بها',
                cta: 'ابدأ مشروعك',
                from: 'ابتداءً من',
                terms: 'تشمل الأسعار التصميم والتنفيذ فقط. تُسعّر النطاقات والاستضافة والصور الجاهزة وكتابة المحتوى بشكل منفصل.',
                landing: {
                    title: 'صفحة هبوط',
                    delivery: 'التسليم خلال \u20662–4\u2069 أيام',
                    description: 'صفحة واحدة مركزة تعرض نشاطك التجاري وتحول الزوار إلى استفسارات.',
                    feature1: 'صفحة واحدة مصممة للموبايل أولًا',
                    feature2: 'نموذج تواصل',
                    feature3: 'تسليم الموقع منشورًا على نطاقك',
                    feature4: 'أساسيات تحسين محركات البحث داخل الصفحة',
                    feature5: 'جولتان من التعديلات'
                },
                business: {
                    title: 'موقع أعمال',
                    delivery: 'التسليم خلال \u20664–7\u2069 أيام',
                    description: 'موقع متكامل لنشاط تجاري يحتاج إلى مساحة للنمو: صفحات وهيكل واضح وطريقة سهلة للطلب أو التواصل.',
                    feature1: '4-5 صفحات',
                    feature2: 'تنظيم للقائمة أو الخدمات',
                    feature3: 'الطلب عبر واتساب أو التواصل',
                    feature4: 'أساسيات تحسين محركات البحث',
                    feature5: 'جولتان من التعديلات'
                },
                custom: {
                    title: 'تطوير مخصص',
                    delivery: 'التسليم خلال \u20661–2\u2069 أسبوع',
                    description: 'تنفيذ يشبه التطبيقات بخصائص فعلية: لوحات تحكم وبيانات وميزات مصممة خصيصًا لطريقة عملك.',
                    feature1: 'مبني باستخدام React',
                    feature2: 'لوحة تحكم أو قاعدة بيانات',
                    feature3: 'ميزات مخصصة',
                    feature4: 'أربع جولات من التعديلات'
                },
                footerQuestion: 'غير متأكد أي باقة تناسبك؟',
                footerDescription: 'أخبرني عن مشروعك وسأرشدك إلى الباقة الأنسب. جميع الأسعار بالجنيه المصري.',
                footerLink: 'ناقش مشروعك'
            },
            notFound: {
                title: 'الصفحة غير موجودة',
                message: 'عذرًا، لم نتمكن من العثور على الصفحة التي تبحث عنها. ربما تم نقلها أو لم تعد متاحة.'
            },
            hero: {
                role: 'مطوّر واجهات أمامية (Front-End Developer)',
                greeting: 'أنا',
                headline: 'أبني مواقع ويب حديثة ومتجاوبة ترتقي بالحضور الرقمي لأعمالك.',
                intro:
                    'أصمّم وأطوّر واجهات ويب نظيفة وسريعة وسهلة الاستخدام باستخدام HTML5 وCSS3 وJavaScript، لمساعدة الشركات والأعمال على التميّز رقمياً.',
                ctaPrimary: 'لنعمل معاً',
                ctaSecondary: 'استكشف مشاريعي',
                portraitAlt: 'صورة شخصية لـ Omar Said، مطوّر واجهات أمامية'
            },
            pillars: {
                cleanCode: 'كود نظيف',
                responsive: 'تصميم متجاوب',
                modernUi: 'واجهات عصرية',
                performance: 'أداء فائق'
            },
            about: {
                label: 'نبذة عني',
                title: 'مطوّر واجهات أمامية يركز على تجارب الويب الحديثة',
                bio1: 'أنا مطوّر واجهات أمامية أبني مواقع ويب حديثة ومتجاوبة باستخدام HTML وCSS وJavaScript.',
                bio2: 'أركز على كتابة كود نظيف وقابل للصيانة، وتصميم مواقع متجاوبة وواجهات مستخدم عصرية وتجارب تصفح سلسة مع عناية خاصة بالأداء وسهولة الاستخدام على جميع الأجهزة.',
                focus1: 'كود نظيف وقابل للصيانة',
                focus2: 'تصميم ويب متجاوب',
                focus3: 'واجهات مستخدم حديثة',
                focus4: 'تجارب مستخدم سلسة',
                focus5: 'الأداء وسهولة الاستخدام',
                valueLabel: 'ما أؤمن به',
                valueTitle: 'مصمّم للإنسان، لا للشاشات فقط',
                valueQuote:
                    'أؤمن بأن الموقع الجيد يجب أن يجمع بين المظهر الأنيق والأداء السلس وسهولة وصول المستخدم إلى ما يبحث عنه.',
                approachLabel: 'منهجية العمل',
                step1Title: 'فهم الهدف',
                step1Desc: 'أبدأ بفهم طبيعة العمل والجمهور المستهدف والأهداف التي يجب أن يحققها الموقع.',
                step2Title: 'بناء التجربة',
                step2Desc: 'أصمّم واجهة نظيفة ومتجاوبة تعمل بسلاسة عبر مختلف مقاسات الشاشات.',
                step3Title: 'التحسين والتسليم',
                step3Desc: 'أختبر الموقع بدقة وأعالج أي مشكلات في التجاوب لضمان جاهزيته الكاملة للاستخدام.'
            },
            education: {
                label: 'الخلفية الأكاديمية',
                title: 'التعليم',
                degreeBadge: 'التأهيل الأكاديمي',
                field: 'علوم الحاسب بتطبيقات الطيران',
                university: 'جامعة الزقازيق الأهلية',
                specializationLabel: 'التخصص',
                specialization: 'نظم معلومات الطيران'
            },
            experience: {
                label: 'الخبرة العملية',
                title: 'الخبرة',
                position: 'مطوّر واجهات أمامية (Front-End Developer)',
                duration: 'أقل من سنة',
                summary:
                    'خبرة عملية وتطبيقية في تطوير المواقع المتجاوبة وتصميم واجهات المستخدم النظيفة والعمل على مشاريع حرة وتطبيقية.',
                resp1: 'تطوير مواقع ويب متجاوبة مع جميع الشاشات',
                resp2: 'بناء واجهات مستخدم حديثة باستخدام HTML وCSS وJavaScript',
                resp3: 'إنشاء صفحات الهبوط ومواقع الأعمال والشركات',
                resp4: 'العمل على مشاريع حرة (Freelance) ومشاريع تطبيقية',
                resp5: 'إصلاح مشكلات التخطيط والتجاوب على مختلف الأجهزة',
                resp6: 'تحسين تصميم المواقع وتجربة المستخدم',
                resp7: 'كتابة كود نظيف ومنظم وقابل للتطوير والصيانة'
            },
            skills: {
                label: 'مهاراتي',
                title: 'التقنيات والقدرات',
                catFrontend: 'تطوير الواجهات الأمامية',
                catTools: 'الأدوات وإدارة الإصدارات',
                catData: 'البرمجة والبيانات'
            },
            projects: {
                label: 'مشاريع مختارة',
                title: 'أبرز الأعمال',
                liveDemo: 'معاينة مباشرة',
                viewAll: 'عرض كل المشاريع',
                allTitle: 'جميع المشاريع',
                backHome: 'العودة إلى الرئيسية',
                loadError: 'تعذر تحميل المشاريع. يرجى المحاولة مرة أخرى لاحقًا.',
                restaurant: {
                    title: 'موقع مطعم مشويات الأصيل',
                    alt: 'لقطة شاشة لموقع مطعم مشويات الأصيل',
                    desc: 'موقع مطعم عصري ومتجاوب يتميز بقائمة طعام تفاعلية وتصميم أنيق وسهولة الطلب عبر واتساب.'
                },
                cafe: {
                    title: 'موقع كافيه (Cafe Website)',
                    alt: 'لقطة شاشة لواجهة موقع Cafe Website المتجاوب',
                    desc: 'يتميز الكافيه بقائمة قهوة مختارة وأجواء بصرية دافئة وجذابة، مع توضيح مواعيد العمل والموقع.'
                },
                digitalbank: {
                    title: 'صفحة هبوط بنك رقمي (Digital Bank)',
                    alt: 'لقطة شاشة لصفحة هبوط Digital Bank Landing Page',
                    desc: 'صفحة هبوط حديثة ومتجاوبة لبنك رقمي، تضم واجهة نظيفة وتنقلاً سلساً وأبرز الخدمات وأحدث المقالات مع تخطيط متوافق تماماً مع جميع مقاسات الشاشات.'
                },
                hotel: {
                    title: 'موقع حجز فنادق (Hotel Booking)',
                    alt: 'لقطة شاشة لمعاينة موقع Hotel Booking Website',
                    desc: 'موقع حجز فنادق بتصميم راقٍ وتخطيط متجاوب بالكامل لتوفير تجربة حجز مريحة وسلسة.'
                },
                leon: {
                    title: 'Leon Studio',
                    alt: 'لقطة شاشة لصفحة هبوط وكالة Leon Studio الرقمية',
                    desc: 'صفحة هبوط حديثة لوكالة رقمية تركز على واجهة مستخدم فاخرة وحركات سلسة وتصميم متجاوب.'
                },
                kasper: {
                    title: 'Kasper',
                    alt: 'لقطة شاشة لموقع الأعمال المتجاوب Kasper',
                    desc: 'موقع أعمال متجاوب تم تنفيذه انطلاقاً من تصميم احترافي مستوحى من Figma بواجهة نظيفة.'
                },
                linkblog: {
                    title: 'Link Blog',
                    alt: 'لقطة شاشة لموقع المدونة المتجاوب Link Blog',
                    desc: 'موقع مدونة نظيف ومتجاوب مصمّم للقراءة المريحة وعرض المحتوى بطباعة عصرية واضحة.'
                }
            },
            testimonials: {
                label: 'آراء العملاء',
                title: 'التوصيات والشهادات',
                feedTitle: 'التوصيات المعتمدة',
                feedSubtitle: 'آراء موثقة شاركها العملاء والمتعاونون.',
                loading: 'جارٍ تحميل التوصيات...',
                emptyTitle: 'لا توجد توصيات منشورة بعد',
                emptyDesc: 'ستظهر آراء العملاء المعتمدة هنا تلقائياً فور الموافقة عليها.',
                loadError: 'تعذر تحميل التوصيات حالياً. يرجى المحاولة لاحقاً.',
                formTitle: 'شاركنا تجربتك',
                formDesc: 'هل تعاملت معي في مشروع؟ اترك رأيك أدناه، وسيتم نشر التوصية بعد المراجعة والاعتماد.',
                nameLabel: 'اسم العميل',
                namePlaceholder: 'الاسم الكامل',
                emailLabel: 'البريد الإلكتروني',
                emailPlaceholder: 'you@example.com',
                emailPrivacy: 'يبقى بريدك الإلكتروني خاصاً ولن يتم عرضه للعامة مطلقاً.',
                messageLabel: 'رسالتك',
                messagePlaceholder: 'شاركنا تجربتك في العمل معاً...',
                submit: 'إرسال التوصية',
                submitting: 'جارٍ الإرسال...',
                submitSuccess: 'شكراً لك! تم استلام توصيتك بنجاح وهي الآن قيد المراجعة.',
                submitNotConfigured:
                    'خدمة التوصيات الخلفية غير مهيأة بعد. يرجى إكمال إعداد Supabase في ملف js/config.js.',
                submitRateLimit: 'يرجى الانتظار قليلاً قبل إرسال توصية أخرى.',
                submitError: 'تعذر إرسال توصيتك حالياً. يرجى المحاولة مرة أخرى بعد قليل.'
            },
            services: {
                label: 'ما يمكنني بناءه',
                title: 'كيف أساعدك',
                cta: 'ناقش مشروعك',
                s1Title: 'صفحات الهبوط (Landing Pages)',
                s1Desc: 'بناء صفحات هبوط مركزة تعرض نشاطك التجاري أو منتجك أو خدمتك بوضوح واحترافية.',
                s2Title: 'مواقع ويب متجاوبة',
                s2Desc: 'تطوير مواقع حديثة تعمل بسلاسة على الهواتف والأجهزة اللوحية وشاشات سطح المكتب.',
                s3Title: 'إصلاح وإعادة تصميم المواقع',
                s3Desc: 'تحسين المواقع الحالية عبر معالجة مشكلات التجاوب والتخطيط وتحديث الواجهات القديمة.'
            },
            contact: {
                label: 'تواصل معي',
                title: 'هل تحتاج إلى موقع ويب لنشاطك التجاري؟',
                intro: 'أخبرني بما تحتاجه، ولنبنِ معاً موقعاً متقناً ومتجاوباً يحقق أهداف أعمالك.',
                emailLabel: 'البريد الإلكتروني',
                whatsappLabel: 'واتساب',
                whatsappCta: 'تواصل عبر واتساب',
                formTitle: 'أرسل رسالة',
                formDesc: 'شاركني تفاصيل مشروعك وسأرد عليك في أقرب وقت.',
                nameLabel: 'الاسم',
                namePlaceholder: 'الاسم الكامل',
                formEmailLabel: 'البريد الإلكتروني',
                emailPlaceholder: 'you@example.com',
                subjectLabel: 'الموضوع',
                subjectPlaceholder: 'صفحة هبوط، إعادة تصميم، موقع متجاوب...',
                messageLabel: 'تفاصيل المشروع',
                messagePlaceholder: 'أخبرني عن أهداف الموقع والجدول الزمني والمتطلبات...',
                submit: 'إرسال الرسالة',
                submitting: 'جارٍ الإرسال...',
                submitSuccess: 'شكراً لك! تم إرسال رسالتك بنجاح.',
                submitNotConfigured:
                    'نظام إرسال الرسائل غير مهيأ بعد. يمكنك التواصل معي مباشرة عبر البريد الإلكتروني أو واتساب.',
                submitRateLimit: 'يرجى الانتظار قليلاً قبل إرسال رسالة أخرى.',
                submitError: 'تعذر إرسال الرسالة حالياً. يرجى مراسلتي مباشرة على os631496@gmail.com.'
            },
            validation: {
                nameRequired: 'يرجى إدخال الاسم (حرفان على الأقل).',
                emailRequired: 'يرجى إدخال عنوان بريد إلكتروني صحيح.',
                subjectRequired: 'يرجى إدخال الموضوع (3 أحرف على الأقل).',
                messageShort: 'يرجى كتابة رسالة لا تقل عن 10 أحرف.'
            },
            footer: {
                copy: '© 2026 Omar Said. جميع الحقوق محفوظة.',
                backToTop: 'العودة للأعلى'
            }
        }
    };

    function getNestedValue(obj, path) {
        return path.split('.').reduce(function (acc, key) {
            return acc && acc[key] !== undefined ? acc[key] : null;
        }, obj);
    }

    function getCurrentLang() {
        return document.documentElement.lang === 'ar' ? 'ar' : 'en';
    }

    function translateKey(key, lang) {
        var activeLang = lang || getCurrentLang();
        var value = getNestedValue(TRANSLATIONS[activeLang], key);
        if (value === null) {
            value = getNestedValue(TRANSLATIONS.en, key);
        }
        return value !== null ? value : key;
    }

    function applyTranslations(lang) {
        var activeLang = lang === 'ar' ? 'ar' : 'en';
        document.documentElement.lang = activeLang;
        document.documentElement.dir = activeLang === 'ar' ? 'rtl' : 'ltr';

        document.querySelectorAll('[data-i18n]').forEach(function (el) {
            var key = el.getAttribute('data-i18n');
            var text = translateKey(key, activeLang);
            if (typeof text === 'string') {
                el.textContent = text;
            }
        });

        document.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) {
            var key = el.getAttribute('data-i18n-placeholder');
            var text = translateKey(key, activeLang);
            if (typeof text === 'string') {
                el.setAttribute('placeholder', text);
            }
        });

        document.querySelectorAll('[data-i18n-alt]').forEach(function (el) {
            var key = el.getAttribute('data-i18n-alt');
            var text = translateKey(key, activeLang);
            if (typeof text === 'string') {
                el.setAttribute('alt', text);
            }
        });

        document.querySelectorAll('[data-i18n-aria]').forEach(function (el) {
            var key = el.getAttribute('data-i18n-aria');
            if (key === 'a11y.toggleTheme') {
                var currentTheme = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
                var themeKey = currentTheme === 'dark' ? 'a11y.toggleThemeLight' : 'a11y.toggleThemeDark';
                el.setAttribute('aria-label', translateKey(themeKey, activeLang));
                return;
            }
            var text = translateKey(key, activeLang);
            if (typeof text === 'string') {
                el.setAttribute('aria-label', text);
            }
        });

        var titleKey = document.documentElement.getAttribute('data-title-i18n') || 'meta.title';
        document.title = translateKey(titleKey, activeLang);
    }

    function setLanguage(lang, persist) {
        var nextLang = lang === 'ar' ? 'ar' : 'en';
        applyTranslations(nextLang);

        if (persist !== false) {
            try {
                localStorage.setItem(STORAGE_KEY, nextLang);
            } catch (e) {
                // Ignore storage restrictions
            }
        }

        window.dispatchEvent(
            new CustomEvent('portfolio:languagechange', {
                detail: { lang: nextLang }
            })
        );
    }

    function initI18n() {
        var initialLang = 'en';
        try {
            if (localStorage.getItem(STORAGE_KEY) === 'ar') {
                initialLang = 'ar';
            }
        } catch (e) {
            initialLang = 'en';
        }

        applyTranslations(initialLang);

        var toggleBtn = document.getElementById('lang-toggle');
        if (toggleBtn) {
            toggleBtn.addEventListener('click', function () {
                var nextLang = getCurrentLang() === 'en' ? 'ar' : 'en';
                setLanguage(nextLang, true);
            });
        }
    }

    window.PortfolioI18n = {
        init: initI18n,
        t: translateKey,
        setLanguage: setLanguage,
        getCurrentLang: getCurrentLang
    };
})(window, document);
