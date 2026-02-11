/* =============================================
   CEO INBOX — MESSAGE GENERATION ENGINE
   150+ templates, shuffled per game, some multi-sentence
   ============================================= */

const MessageEngine = (() => {

    // ---- Senders (name + title) ----
    const SENDERS = {
        people: [
            { name: 'Priya Sharma', title: 'VP of People' },
            { name: 'Marcus Chen', title: 'Senior Engineer' },
            { name: 'Diana Reeves', title: 'Your EA' },
            { name: 'Robert Okafor', title: 'Head of HR' },
            { name: 'Jess Tanaka', title: 'Team Lead' },
            { name: 'Amara Osei', title: 'Chief of Staff' },
            { name: 'Dev Patel', title: 'Engineering Manager' },
            { name: 'Sophie Laurent', title: 'Product Manager' },
            { name: 'Tom Brennan', title: 'Office Manager' },
            { name: 'Keisha Williams', title: 'D&I Lead' },
            { name: 'Liam O\'Connor', title: 'Recruiter' },
            { name: 'Nina Vasquez', title: 'VP of Talent' }
        ],
        product: [
            { name: 'Raj Kapoor', title: 'CTO' },
            { name: 'The Product Team', title: '' },
            { name: 'Elena Morozova', title: 'VP of Engineering' },
            { name: 'Yuki Sato', title: 'Lead Designer' },
            { name: 'Brian Walsh', title: 'QA Lead' },
            { name: 'Carla Mendez', title: 'Head of Product' },
            { name: 'The Dev Team', title: '' },
            { name: 'Alex Rivera', title: 'Tech Lead' },
            { name: 'The SRE Team', title: '' },
            { name: 'Nadia Petrova', title: 'Security Lead' },
            { name: 'The Data Team', title: '' },
            { name: 'James Whitfield', title: 'Architect' }
        ],
        money: [
            { name: 'Margaret Liu', title: 'CFO' },
            { name: 'The Board', title: '' },
            { name: 'David Thornton', title: 'Investor' },
            { name: 'Rachel Kim', title: 'VP of Sales' },
            { name: 'The Finance Team', title: '' },
            { name: 'Sarah Mitchell', title: 'Key Client' },
            { name: 'Carlos Gutierrez', title: 'Head of Partnerships' },
            { name: 'The Legal Team', title: '' },
            { name: 'Frank DeLuca', title: 'Controller' },
            { name: 'Patricia Huang', title: 'Board Member' },
            { name: 'Ryan Foster', title: 'VP of Marketing' },
            { name: 'Nexacore Inc.', title: 'Enterprise Client' }
        ]
    };

    // ---- Base Message Templates ----
    const TEMPLATES = [
        // ===== PEOPLE — HIGH =====
        { subject: "Two resignations just hit my desk", text: "Two engineers just handed in their resignation letters.", urgency: "high", impact: "people", emotion: "urgent" },
        { subject: "Harassment complaint — senior leader", text: "HR says a harassment complaint was filed this morning. The accused is a senior leader.", urgency: "high", impact: "people", emotion: "urgent" },
        { subject: "I'm done by Friday", text: "Your VP of People is threatening to quit by Friday. She says the culture has become toxic.", urgency: "high", impact: "people", emotion: "urgent" },
        { subject: "Incident during standup", text: "A team lead just broke down crying in a standup meeting. People are scared.", urgency: "high", impact: "people", emotion: "urgent" },
        { subject: "Three devs interviewing elsewhere", text: "Three senior devs say they'll leave without a raise this quarter. They've already been interviewing.", urgency: "high", impact: "people", emotion: "urgent" },
        { subject: "QA team refusing overtime", text: "The entire QA team is refusing to work overtime again. They say they've been doing it for three months straight.", urgency: "high", impact: "people", emotion: "urgent" },
        { subject: "Glassdoor review trending", text: "An employee just posted a scathing Glassdoor review. It's trending.", urgency: "high", impact: "people", emotion: "concerning" },
        { subject: "Head of design walked out", text: "Your head of design walked out of a meeting and hasn't come back. Nobody can reach her.", urgency: "high", impact: "people", emotion: "urgent" },
        { subject: "Medical emergency at desk", text: "A senior engineer just collapsed at their desk. Ambulance is on the way.", urgency: "high", impact: "people", emotion: "urgent" },
        { subject: "Two teams fighting on Slack", text: "Two teams are publicly fighting on Slack. Screenshots are circulating.", urgency: "high", impact: "people", emotion: "urgent" },
        { subject: "VP spreading misinformation", text: "Your VP of Engineering just told his entire team he's being 'forced out.' He's not. But now everyone believes it.", urgency: "high", impact: "people", emotion: "urgent" },
        { subject: "Walkout threat — RTO policy", text: "A group of employees is threatening a walkout over the RTO policy. They want a meeting with you by end of day.", urgency: "high", impact: "people", emotion: "urgent" },
        { subject: "Salary data leaked", text: "Someone leaked internal salary data. People are furious about the pay gaps.", urgency: "high", impact: "people", emotion: "urgent" },
        { subject: "EA quit — no notice", text: "Your EA just quit without notice. Your calendar for the next two weeks is a disaster.", urgency: "high", impact: "people", emotion: "urgent" },

        // ===== PEOPLE — MEDIUM =====
        { subject: "Morale survey results are in", text: "Morale survey results are in. They're the worst we've ever seen. 40% of staff are 'actively disengaged.'", urgency: "medium", impact: "people", emotion: "concerning" },
        { subject: "Re: Promotion timeline (3rd ask)", text: "A manager is asking about the promotion timeline—again. Third time this month.", urgency: "medium", impact: "people", emotion: "neutral" },
        { subject: "Remote team feels excluded", text: "The remote team says they feel excluded from decisions. They want a town hall.", urgency: "medium", impact: "people", emotion: "concerning" },
        { subject: "Layoff rumors spreading fast", text: "Someone on the team asked if layoffs are coming. The question spread to three other teams within an hour.", urgency: "medium", impact: "people", emotion: "concerning" },
        { subject: "Team restructuring proposal", text: "Your chief of staff wants to discuss team restructuring.", urgency: "medium", impact: "people", emotion: "neutral" },
        { subject: "RTO petition circulating", text: "Employees are complaining about the return-to-office policy. A petition is circulating.", urgency: "medium", impact: "people", emotion: "concerning" },
        { subject: "Top performer interviewing at [competitor]", text: "A star performer is interviewing at a competitor. HR found out through a reference check.", urgency: "medium", impact: "people", emotion: "concerning" },
        { subject: "You're triple-booked tomorrow", text: "Your EA says scheduling conflicts are getting unmanageable. You're triple-booked tomorrow.", urgency: "medium", impact: "people", emotion: "neutral" },
        { subject: "Intern program budget — approval needed", text: "The intern program budget needs your approval by tomorrow.", urgency: "medium", impact: "people", emotion: "neutral" },
        { subject: "Headcount request — team at breaking point", text: "A team lead is asking for headcount to hire two juniors. Says the team is at breaking point.", urgency: "medium", impact: "people", emotion: "neutral" },
        { subject: "Burnout risk flagged — 3 employees", text: "Three people on the product team haven't taken vacation in 8 months. HR is flagging burnout risk.", urgency: "medium", impact: "people", emotion: "concerning" },
        { subject: "Engineering vs. Product friction", text: "The engineering team is complaining that product keeps changing requirements mid-sprint.", urgency: "medium", impact: "people", emotion: "concerning" },
        { subject: "Offer rejected — candidate wanted 30% more", text: "Your recruiter says the offer was rejected. The candidate wanted 30% more.", urgency: "medium", impact: "people", emotion: "neutral" },
        { subject: "Two managers need you to arbitrate", text: "Two managers have conflicting priorities and both want you to resolve it.", urgency: "medium", impact: "people", emotion: "neutral" },
        { subject: "Benefits renewal — 22% cost increase", text: "The benefits renewal is coming up. The cost increase is 22%. HR needs direction.", urgency: "medium", impact: "people", emotion: "concerning" },
        { subject: "ADA accommodation request — 48hr deadline", text: "An employee filed an ADA accommodation request. Legal says we need to respond within 48 hours.", urgency: "medium", impact: "people", emotion: "neutral" },
        { subject: "Diversity numbers went backwards", text: "Your D&I lead says diversity numbers went backwards this quarter. She wants to present to the board.", urgency: "medium", impact: "people", emotion: "concerning" },
        { subject: "PIP request — need your sign-off", text: "A manager wants to put someone on a PIP. They're asking for your blessing.", urgency: "medium", impact: "people", emotion: "neutral" },

        // ===== PEOPLE — LOW =====
        { subject: "Team offsite idea", text: "Someone suggested a team offsite. Thoughts?", urgency: "low", impact: "people", emotion: "neutral" },
        { subject: "Snack budget request", text: "The office snack budget request is sitting in your inbox.", urgency: "low", impact: "people", emotion: "neutral" },
        { subject: "Can I work from Bali?", text: "A new hire wants to know if they can work from Bali.", urgency: "low", impact: "people", emotion: "neutral" },
        { subject: "Employee handbook update — sign-off", text: "HR is updating the employee handbook. Need your sign-off.", urgency: "low", impact: "people", emotion: "neutral" },
        { subject: "Request: monthly 1:1s instead of quarterly", text: "Your VP of People wants monthly 1:1s. Currently quarterly.", urgency: "low", impact: "people", emotion: "neutral" },
        { subject: "Four-day work week question", text: "An engineer asked about switching to a four-day work week.", urgency: "low", impact: "people", emotion: "neutral" },
        { subject: "Holiday party budget — $15K?", text: "The holiday party committee wants a budget. Last year was $15K.", urgency: "low", impact: "people", emotion: "neutral" },
        { subject: "Standing desks for new office?", text: "Someone asked if we can get standing desks for the new office.", urgency: "low", impact: "people", emotion: "neutral" },
        { subject: "Lunch book club sponsorship", text: "A team wants to start a book club during lunch. They want you to sponsor it.", urgency: "low", impact: "people", emotion: "neutral" },
        { subject: "New chairs needed — current ones falling apart", text: "Your office manager needs approval for new chairs. The current ones are falling apart.", urgency: "low", impact: "people", emotion: "neutral" },

        // ===== PRODUCT — HIGH =====
        { subject: "PRODUCTION DOWN — customers tweeting", text: "Production is down. Customers are tweeting about it. Support tickets spiking.", urgency: "high", impact: "product", emotion: "urgent" },
        { subject: "Critical API vulnerability — possible breach", text: "A critical security vulnerability was found in the main API. We may have been breached.", urgency: "high", impact: "product", emotion: "urgent" },
        { subject: "Showstopper bug — launch is tomorrow", text: "The product launch is tomorrow and QA found a showstopper bug. The fix could take 2 days.", urgency: "high", impact: "product", emotion: "urgent" },
        { subject: "Client data exposed — legal involved", text: "A major client's data was exposed in a misconfiguration. Legal is already involved.", urgency: "high", impact: "product", emotion: "urgent" },
        { subject: "Competitor shipped our feature", text: "Your competitor just shipped the feature you've been building for 6 months.", urgency: "high", impact: "product", emotion: "concerning" },
        { subject: "App crashing for 30% of users — rating 2.1", text: "The app is crashing for 30% of users after the latest update. App store rating dropped to 2.1.", urgency: "high", impact: "product", emotion: "urgent" },
        { subject: "Migration: now or lose a month", text: "Your CTO says the migration must happen now or we lose a month. But the team isn't ready.", urgency: "high", impact: "product", emotion: "urgent" },
        { subject: "User churn spiked 40% overnight", text: "User churn spiked 40% overnight. No one knows why yet.", urgency: "high", impact: "product", emotion: "urgent" },
        { subject: "Database at 95% capacity", text: "The database is at 95% capacity. If it fills up, everything goes down.", urgency: "high", impact: "product", emotion: "urgent" },
        { subject: "AWS pricing change — costs tripling", text: "AWS just notified us of a pricing change. Our infra costs will triple next month unless we migrate.", urgency: "high", impact: "product", emotion: "urgent" },
        { subject: "Google de-indexed us — zero organic traffic", text: "Google just de-indexed our main site. Organic traffic dropped to zero. SEO team is panicking.", urgency: "high", impact: "product", emotion: "urgent" },
        { subject: "Credentials leaked on GitHub", text: "A contractor pushed code with credentials hardcoded. They're now on GitHub.", urgency: "high", impact: "product", emotion: "urgent" },
        { subject: "Payments failing — double charges", text: "The payment processing integration is failing intermittently. Some customers are being double-charged.", urgency: "high", impact: "product", emotion: "urgent" },
        { subject: "Cease-and-desist on our SDK", text: "Your biggest mobile client just sent a cease-and-desist about our SDK. Says it violates their ToS.", urgency: "high", impact: "product", emotion: "urgent" },

        // ===== PRODUCT — MEDIUM =====
        { subject: "Q3 roadmap blocked — needs re-prioritization", text: "The product roadmap needs to be re-prioritized for Q3. Three teams are blocked.", urgency: "medium", impact: "product", emotion: "neutral" },
        { subject: "Proposal: full sprint on tech debt", text: "Tech debt is slowing the team down. CTO wants a full sprint dedicated to cleanup.", urgency: "medium", impact: "product", emotion: "concerning" },
        { subject: "Onboarding conversion down 18%", text: "A designer wants to overhaul the onboarding flow. Says conversion is down 18%.", urgency: "medium", impact: "product", emotion: "neutral" },
        { subject: "QA coverage dangerously low on mobile", text: "QA is requesting more testing resources for the mobile app. Says coverage is dangerously low.", urgency: "medium", impact: "product", emotion: "neutral" },
        { subject: "Analytics dashboard broken for 2 weeks", text: "The analytics dashboard hasn't been accurate for two weeks. Decisions are being made on bad data.", urgency: "medium", impact: "product", emotion: "concerning" },
        { subject: "Design vs. Engineering scope dispute", text: "There's a disagreement between design and engineering on scope. Both sides are escalating.", urgency: "medium", impact: "product", emotion: "neutral" },
        { subject: "47 unprioritized feature requests", text: "Feature requests from enterprise clients are piling up. 47 open items, no prioritization.", urgency: "medium", impact: "product", emotion: "neutral" },
        { subject: "Full billing system rewrite — 4 months", text: "Your CTO is proposing a full rewrite of the billing system. Estimated 4 months.", urgency: "medium", impact: "product", emotion: "concerning" },
        { subject: "Beta NPS dropped from 45 to 28", text: "The new feature got mixed reviews in beta testing. NPS dropped from 45 to 28.", urgency: "medium", impact: "product", emotion: "concerning" },
        { subject: "Accessibility audit: 47 critical issues", text: "Accessibility audit flagged 47 critical issues. We could be liable.", urgency: "medium", impact: "product", emotion: "neutral" },
        { subject: "API response time degraded 300%", text: "The API response time has degraded 300% over the last month. Enterprise clients are noticing.", urgency: "medium", impact: "product", emotion: "concerning" },
        { subject: "Microservices proposal — team split 50/50", text: "Your architect wants to introduce microservices. The team is split 50/50 on whether it's worth it.", urgency: "medium", impact: "product", emotion: "neutral" },
        { subject: "CI/CD pipeline flaky all week", text: "CI/CD pipeline has been flaky for a week. Deploys are taking 3x longer than normal.", urgency: "medium", impact: "product", emotion: "concerning" },
        { subject: "GDPR: 12 issues, remediation plan due next week", text: "GDPR compliance review found 12 issues. Legal needs a remediation plan by next week.", urgency: "medium", impact: "product", emotion: "concerning" },
        { subject: "Mobile memory leak — older devices dying", text: "The mobile app has a memory leak. Users on older devices can't use it for more than 10 minutes.", urgency: "medium", impact: "product", emotion: "concerning" },
        { subject: "Mandatory 2FA debate", text: "Your security lead wants to mandate 2FA for all employees. Engineering says it'll slow them down.", urgency: "medium", impact: "product", emotion: "neutral" },

        // ===== PRODUCT — LOW =====
        { subject: "New framework for next sprint?", text: "An engineer wants to try a new framework for the next sprint.", urgency: "low", impact: "product", emotion: "neutral" },
        { subject: "Docs haven't been updated since Q2", text: "The documentation hasn't been updated since last quarter.", urgency: "low", impact: "product", emotion: "neutral" },
        { subject: "Fwd: Microservices article — worth discussing?", text: "Your CTO shared an article on microservices. Worth discussing?", urgency: "low", impact: "product", emotion: "neutral" },
        { subject: "Open-sourcing internal tool?", text: "Someone asked about open-sourcing an internal tool.", urgency: "low", impact: "product", emotion: "neutral" },
        { subject: "Dark mode prototype — want a preview?", text: "Design is prototyping a dark mode. Want a preview?", urgency: "low", impact: "product", emotion: "neutral" },
        { subject: "Staging environment acting up again", text: "The staging environment is acting flaky again.", urgency: "low", impact: "product", emotion: "neutral" },
        { subject: "Blog post draft — needs your approval", text: "A junior dev wrote a blog post about working here. PR wants your approval.", urgency: "low", impact: "product", emotion: "neutral" },
        { subject: "Performance fix: 15% server cost savings", text: "Someone found a performance optimization that could save 15% on server costs.", urgency: "low", impact: "product", emotion: "neutral" },
        { subject: "Three deprecated design components", text: "The design system needs updating. Three components are deprecated.", urgency: "low", impact: "product", emotion: "neutral" },
        { subject: "Intern demo on Friday?", text: "An intern built a cool internal tool. Demo on Friday?", urgency: "low", impact: "product", emotion: "neutral" },

        // ===== MONEY — HIGH =====
        { subject: "Biggest client threatening to cancel", text: "Your biggest client is threatening to cancel their contract. They want a call with you personally.", urgency: "high", impact: "money", emotion: "urgent" },
        { subject: "Runway: 4 months. Board wants a plan.", text: "Runway is down to four months. The board wants a plan by Monday.", urgency: "high", impact: "money", emotion: "urgent" },
        { subject: "Investor pulled out — $3M gap", text: "An investor pulled out of the next round. We need to fill a $3M gap.", urgency: "high", impact: "money", emotion: "urgent" },
        { subject: "Payroll shortfall next month", text: "The CFO says payroll might be short next month if revenue doesn't pick up this week.", urgency: "high", impact: "money", emotion: "urgent" },
        { subject: "Financial audit — 30-day deadline", text: "A regulator just requested a full financial audit. Deadline: 30 days.", urgency: "high", impact: "money", emotion: "urgent" },
        { subject: "Sales missed target by 35%", text: "Your VP of Sales missed quarterly targets by 35%. The board is furious.", urgency: "high", impact: "money", emotion: "concerning" },
        { subject: "Lawsuit: $2.5M vendor claim", text: "Legal says we're being sued by a former vendor for $2.5M.", urgency: "high", impact: "money", emotion: "urgent" },
        { subject: "Partnership falling through — CEO wants you today", text: "A key partnership deal is about to fall through. The partner CEO wants to hear from you today.", urgency: "high", impact: "money", emotion: "urgent" },
        { subject: "$180K chargeback — client says we didn't deliver", text: "A major customer just filed a chargeback for $180K. Says we didn't deliver.", urgency: "high", impact: "money", emotion: "urgent" },
        { subject: "Insurance premium tripled", text: "Your insurance premium is being tripled after a claim. CFO needs a decision on coverage.", urgency: "high", impact: "money", emotion: "urgent" },
        { subject: "SEC inquiry — fundraise disclosures", text: "The SEC is asking questions about our last fundraise disclosures.", urgency: "high", impact: "money", emotion: "urgent" },
        { subject: "Class action filed — media picking up", text: "A class action lawsuit was just filed by users over the data breach. Media is picking it up.", urgency: "high", impact: "money", emotion: "urgent" },
        { subject: "Top sales rep left — took 3 accounts", text: "Your top sales rep just left for a competitor. She took 3 enterprise accounts with her.", urgency: "high", impact: "money", emotion: "urgent" },
        { subject: "Bank may freeze credit line — urgency", text: "The bank is threatening to freeze our line of credit. They want updated financials today.", urgency: "high", impact: "money", emotion: "urgent" },

        // ===== MONEY — MEDIUM =====
        { subject: "Revised forecast due Friday", text: "The board wants a revised financial forecast by Friday.", urgency: "medium", impact: "money", emotion: "neutral" },
        { subject: "Marketing wants 40% more budget", text: "Marketing is requesting a 40% budget increase for next quarter. Says competitors are outspending us.", urgency: "medium", impact: "money", emotion: "neutral" },
        { subject: "Pricing strategy: raise prices 25%?", text: "Your CFO needs approval on the new pricing strategy. Wants to raise prices 25%.", urgency: "medium", impact: "money", emotion: "neutral" },
        { subject: "Acquisition inquiry — exploratory", text: "A potential acquirer reached out. Exploratory conversation?", urgency: "medium", impact: "money", emotion: "neutral" },
        { subject: "Sales pipeline: only 40% of quota covered", text: "The sales pipeline is looking thin for next quarter. Only 40% of quota is covered.", urgency: "medium", impact: "money", emotion: "concerning" },
        { subject: "$500K deal needs your involvement", text: "An enterprise deal needs your personal involvement to close. It's $500K ARR.", urgency: "medium", impact: "money", emotion: "neutral" },
        { subject: "Churn accelerating — renewals -15%", text: "Subscription renewals are trending 15% below forecast. Churn is accelerating.", urgency: "medium", impact: "money", emotion: "concerning" },
        { subject: "Co-sell agreement with a rival?", text: "Your head of partnerships wants to explore a co-sell agreement with a rival.", urgency: "medium", impact: "money", emotion: "neutral" },
        { subject: "Vendor renegotiation — $200K savings possible", text: "The legal team wants to renegotiate vendor contracts. Could save $200K.", urgency: "medium", impact: "money", emotion: "neutral" },
        { subject: "$2M in overdue invoices — some 90+ days", text: "Accounts receivable has $2M in overdue invoices. Some are 90+ days.", urgency: "medium", impact: "money", emotion: "concerning" },
        { subject: "Revenue recognition discrepancy", text: "Your controller found a discrepancy in last quarter's revenue recognition. Could be material.", urgency: "medium", impact: "money", emotion: "concerning" },
        { subject: "New KPI for board dashboard", text: "A board member wants to add a new KPI to the dashboard. It'll require engineering work.", urgency: "medium", impact: "money", emotion: "neutral" },
        { subject: "Competitor raised $50M — investors asking", text: "A competitor just raised $50M. Your investors are asking how you'll respond.", urgency: "medium", impact: "money", emotion: "concerning" },
        { subject: "Tax filing — three signatures needed", text: "Tax filing deadline is approaching. Your CFO needs three signatures from you.", urgency: "medium", impact: "money", emotion: "neutral" },
        { subject: "40% renewal discount request — 3rd largest client", text: "A customer wants a 40% discount on their renewal. They're our third-largest account.", urgency: "medium", impact: "money", emotion: "neutral" },
        { subject: "Conference sponsorship: $150K — ROI unclear", text: "Your marketing VP wants to sponsor a major conference. Cost: $150K. ROI is unclear.", urgency: "medium", impact: "money", emotion: "neutral" },

        // ===== MONEY — LOW =====
        { subject: "Annual budget timeline — your input", text: "Finance wants your input on the annual budget timeline.", urgency: "low", impact: "money", emotion: "neutral" },
        { subject: "Small startup partnership pitch", text: "A small startup wants to partner. Low revenue potential.", urgency: "low", impact: "money", emotion: "neutral" },
        { subject: "Switching accounting software", text: "Your CFO wants to switch accounting software.", urgency: "low", impact: "money", emotion: "neutral" },
        { subject: "Keynote speaking invitation — paid", text: "A conference wants you as a keynote speaker. Paid.", urgency: "low", impact: "money", emotion: "neutral" },
        { subject: "Last month's expense reports", text: "Expense reports from last month need your approval.", urgency: "low", impact: "money", emotion: "neutral" },
        { subject: "Fwd: Favorable analyst report", text: "An analyst published a favorable report about the sector.", urgency: "low", impact: "money", emotion: "neutral" },
        { subject: "Podcast interview request", text: "A podcast wants to interview you about startup leadership.", urgency: "low", impact: "money", emotion: "neutral" },
        { subject: "Credit card charges — verification needed", text: "The company credit card statement has a few charges that need verification.", urgency: "low", impact: "money", emotion: "neutral" },
        { subject: "VC coffee chat — no agenda", text: "A VC firm wants to schedule a 'get to know you' coffee. No agenda.", urgency: "low", impact: "money", emotion: "neutral" },
        { subject: "Equipment depreciation question", text: "Your accountant has a question about the equipment depreciation schedule.", urgency: "low", impact: "money", emotion: "neutral" }
    ];

    // ---- Context-Aware Templates ----
    const CONTEXT_TEMPLATES = {
        handle: [
            { subject: "You haven't eaten today", text: "You've been in back-to-back fires all day. Your EA is concerned about your schedule — you haven't eaten.", urgency: "medium", impact: "people", emotion: "concerning" },
            { subject: "People say you're micromanaging", text: "People say you're micromanaging. 'Let us handle things,' they're saying behind your back.", urgency: "medium", impact: "people", emotion: "concerning" },
            { subject: "Team feels sidelined", text: "You handled too many things yourself. The team feels sidelined and resentful.", urgency: "medium", impact: "people", emotion: "concerning" },
            { subject: "Are you okay?", text: "You look exhausted. Your chief of staff pulled you aside — she thinks you're burning out.", urgency: "low", impact: "people", emotion: "concerning" },
            { subject: "Board concern: can you scale?", text: "The board noticed you're personally involved in everything. They're questioning your ability to scale.", urgency: "medium", impact: "money", emotion: "neutral" },
            { subject: "Stop being the bottleneck", text: "Your CTO says you need to stop being a bottleneck. 'You can't review every PR.'", urgency: "medium", impact: "product", emotion: "concerning" },
            { subject: "HR flag: 70+ hours / week", text: "HR flagged that your working hours are unsustainable. You've logged 70+ hours each of the last 3 weeks.", urgency: "medium", impact: "people", emotion: "concerning" },
        ],
        delegate: [
            { subject: "Delegated task fell through the cracks", text: "The task you delegated just fell through the cracks. Nobody followed up and now it's a fire.", urgency: "high", impact: "product", emotion: "urgent" },
            { subject: "Delegated engineers overwhelmed", text: "The engineers you delegated to are saying they're overwhelmed. One is considering quitting.", urgency: "medium", impact: "people", emotion: "concerning" },
            { subject: "Stalled project — no clear owner", text: "A delegated project has no clear owner. It's stalled for two weeks.", urgency: "medium", impact: "product", emotion: "concerning" },
            { subject: "We need guidance, not more work", text: "Your team says they need guidance, not just more work dumped on them.", urgency: "medium", impact: "people", emotion: "concerning" },
            { subject: "Delegated task done wrong — client leaving", text: "One of the tasks you delegated was done wrong. The client is threatening to leave.", urgency: "high", impact: "money", emotion: "urgent" },
            { subject: "Junior's mistake — sprint-long fix", text: "A junior you delegated to made a costly mistake. The fix will take a sprint.", urgency: "high", impact: "product", emotion: "urgent" },
            { subject: "Too many delegated items stuck", text: "Multiple delegated items are stuck because people don't have enough context to make decisions.", urgency: "medium", impact: "product", emotion: "concerning" },
        ],
        defer: [
            { subject: "Deferred item just became a crisis", text: "That thing you deferred? It just became a crisis. Two teams are now blocked.", urgency: "high", impact: "product", emotion: "urgent" },
            { subject: "Three deferred decisions blocking product", text: "Three deferred decisions are now blocking the product team. They've been idle for days.", urgency: "high", impact: "product", emotion: "urgent" },
            { subject: "Deferred contract auto-renewed at +40%", text: "A deferred vendor contract just auto-renewed at 40% higher rate. CFO is not happy.", urgency: "medium", impact: "money", emotion: "concerning" },
            { subject: "Team waiting on your decisions", text: "Your team is waiting on decisions you haven't made yet. Morale is dropping.", urgency: "medium", impact: "people", emotion: "concerning" },
            { subject: "Lost two deals to faster competitors", text: "Competitors moved while you waited. We lost two deals this week to faster companies.", urgency: "high", impact: "money", emotion: "urgent" },
            { subject: "Understaffed for a month — quality slipping", text: "A deferred hiring decision means the team has been understaffed for a month. Quality is slipping.", urgency: "medium", impact: "people", emotion: "concerning" },
            { subject: "Deferred issue went viral", text: "The issue you put off last week? A customer found it. It's on Twitter.", urgency: "high", impact: "money", emotion: "urgent" },
        ],
        ignore: [
            { subject: "Front page of Hacker News. About us.", text: "Remember that issue you ignored? It's now on the front page of Hacker News.", urgency: "high", impact: "money", emotion: "urgent" },
            { subject: "Trust eroding — team noticed", text: "The team noticed you ignored their last request. Trust is eroding fast.", urgency: "high", impact: "people", emotion: "concerning" },
            { subject: "Ignored email → PR disaster", text: "An ignored email turned into a PR disaster. Reporters are calling.", urgency: "high", impact: "money", emotion: "urgent" },
            { subject: "Slack is toxic — people feel ignored", text: "People are whispering that you don't care about their concerns. Slack is toxic.", urgency: "medium", impact: "people", emotion: "concerning" },
            { subject: "Client posted about being ignored on LinkedIn", text: "The client you ignored just posted about it on LinkedIn. Other clients are asking questions.", urgency: "high", impact: "money", emotion: "urgent" },
            { subject: "$800K deal gone — you ignored it", text: "Your VP of Sales says the deal you ignored last week just went to a competitor. $800K gone.", urgency: "high", impact: "money", emotion: "urgent" },
            { subject: "Ignored compliance → regulatory review", text: "An ignored compliance issue just triggered a regulatory review. Legal is scrambling.", urgency: "high", impact: "money", emotion: "urgent" },
        ]
    };

    // ---- Pressure Messages (late-game) ----
    const PRESSURE_TEMPLATES = [
        { subject: "47 unread — this is just priority inbox", text: "You have 47 unread messages. This is just the priority inbox.", urgency: "high", impact: "product", emotion: "urgent" },
        { subject: "Zero free slots this week", text: "Your calendar has zero free slots for the rest of the week. Three people are waiting outside your office.", urgency: "medium", impact: "people", emotion: "concerning" },
        { subject: "Reporter asking for comment — 30 min", text: "A reporter is asking for comment on the company rumors. PR says you have 30 minutes before they publish.", urgency: "high", impact: "money", emotion: "urgent" },
        { subject: "Call me. Now.", text: "The board chair just texted: 'Call me. Now.'", urgency: "high", impact: "money", emotion: "urgent" },
        { subject: "You missed the school play", text: "You missed your kid's school play. Your partner is upset. Your assistant saw the text.", urgency: "high", impact: "people", emotion: "concerning" },
        { subject: "Missed checkup — third time", text: "Your doctor's office called. You missed your checkup again. Third time.", urgency: "low", impact: "people", emotion: "concerning" },
        { subject: "200+ Slack, 80 Teams, 150 email", text: "Slack has 200+ unread messages. Teams has 80. Your email has 150. And it's only 2 PM.", urgency: "medium", impact: "product", emotion: "urgent" },
        { subject: "Everyone is waiting on you", text: "Everyone's waiting for your decision. The silence is loud.", urgency: "high", impact: "product", emotion: "urgent" },
        { subject: "Quarterly update overdue", text: "Investors are asking why the quarterly update is late. Your CFO is drafting one without you.", urgency: "high", impact: "money", emotion: "urgent" },
        { subject: "Your co-founder is worried about you", text: "Your co-founder just called. She's worried about you. That's never happened before.", urgency: "medium", impact: "people", emotion: "concerning" },
        { subject: "Account locked — 'security review'", text: "IT just locked you out of a system for 'security review.' Nobody told you why.", urgency: "high", impact: "product", emotion: "urgent" },
        { subject: "Board meeting at 8 AM — you're not prepped", text: "You just realized you forgot to prep for tomorrow's board meeting. It starts at 8 AM.", urgency: "high", impact: "money", emotion: "urgent" },
        { subject: "People are losing confidence", text: "Your chief of staff sent you a text: 'People are losing confidence. We need to talk.'", urgency: "high", impact: "people", emotion: "urgent" },
        { subject: "All-hands in 20 min — no talking points", text: "The all-hands is in 20 minutes. You don't have talking points. Everyone is expecting answers.", urgency: "high", impact: "people", emotion: "urgent" },
        { subject: "Competitor raised 2x — TechCrunch wants comment", text: "Your competitor just announced a funding round twice the size of yours. TechCrunch is asking for comment.", urgency: "high", impact: "money", emotion: "urgent" },
    ];

    // ---- Shuffled indices for ordering ----
    let shuffledIndices = [];
    let shufflePosition = 0;
    let shuffledContextIndices = { handle: [], delegate: [], defer: [], ignore: [] };
    let contextPositions = { handle: 0, delegate: 0, defer: 0, ignore: 0 };
    let shuffledPressureIndices = [];
    let pressurePosition = 0;

    function _shuffle(arr) {
        const a = [...arr];
        for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
    }

    function reset() {
        // Build shuffled indices for ALL templates
        shuffledIndices = _shuffle(Array.from({ length: TEMPLATES.length }, (_, i) => i));
        shufflePosition = 0;

        // Shuffle context templates per action
        for (const action of ['handle', 'delegate', 'defer', 'ignore']) {
            shuffledContextIndices[action] = _shuffle(Array.from({ length: CONTEXT_TEMPLATES[action].length }, (_, i) => i));
            contextPositions[action] = 0;
        }

        // Shuffle pressure templates
        shuffledPressureIndices = _shuffle(Array.from({ length: PRESSURE_TEMPLATES.length }, (_, i) => i));
        pressurePosition = 0;
    }

    function _pickNext(arr, shuffled, positionRef) {
        if (positionRef.pos >= shuffled.length) {
            // Re-shuffle when exhausted
            const newShuffle = _shuffle(Array.from({ length: arr.length }, (_, i) => i));
            shuffled.length = 0;
            shuffled.push(...newShuffle);
            positionRef.pos = 0;
        }
        const idx = shuffled[positionRef.pos];
        positionRef.pos++;
        return arr[idx];
    }

    function _getSender(impact) {
        const pool = SENDERS[impact] || SENDERS.people;
        const sender = pool[Math.floor(Math.random() * pool.length)];
        return sender;
    }

    /**
     * Generate the next message.
     */
    function generateMessage(opts = {}) {
        const { actionCounts = {}, elapsedSeconds = 0, totalMessages = 0 } = opts;

        // Context chance increases over time
        let contextChance = 0.15;
        if (totalMessages > 10) contextChance = 0.25;
        if (totalMessages > 20) contextChance = 0.35;

        const dominant = _getDominantAction(actionCounts);

        // Late-game pressure messages (after 3:20 elapsed)
        if (elapsedSeconds > 200 && Math.random() < 0.35) {
            const tmpl = _pickNext(PRESSURE_TEMPLATES, shuffledPressureIndices, { get pos() { return pressurePosition; }, set pos(v) { pressurePosition = v; } });
            const sender = _getSender(tmpl.impact);
            return { ...tmpl, sender: sender.title ? `${sender.name}, ${sender.title}` : sender.name, senderName: sender.name, senderTitle: sender.title };
        }

        // Context-aware message
        if (dominant && Math.random() < contextChance && actionCounts[dominant] >= 3) {
            const pool = CONTEXT_TEMPLATES[dominant];
            if (pool) {
                const tmpl = _pickNext(pool, shuffledContextIndices[dominant], { get pos() { return contextPositions[dominant]; }, set pos(v) { contextPositions[dominant] = v; } });
                const sender = _getSender(tmpl.impact);
                return { ...tmpl, sender: sender.title ? `${sender.name}, ${sender.title}` : sender.name, senderName: sender.name, senderTitle: sender.title };
            }
        }

        // Bias toward high urgency as time progresses
        if (elapsedSeconds > 220 && Math.random() < 0.7) {
            // Filter high-urgency from remaining shuffled
            const remaining = shuffledIndices.slice(shufflePosition);
            const highRemaining = remaining.filter(i => TEMPLATES[i].urgency === 'high');
            if (highRemaining.length > 0) {
                const pickIdx = highRemaining[Math.floor(Math.random() * highRemaining.length)];
                // Remove from shuffled order to avoid duplication
                const pos = shuffledIndices.indexOf(pickIdx, shufflePosition);
                if (pos !== -1) {
                    shuffledIndices.splice(pos, 1);
                    // Don't increment shufflePosition since we removed
                }
                const sender = _getSender(TEMPLATES[pickIdx].impact);
                return { ...TEMPLATES[pickIdx], sender: sender.title ? `${sender.name}, ${sender.title}` : sender.name, senderName: sender.name, senderTitle: sender.title };
            }
        }

        // Normal: pick next from shuffled order
        if (shufflePosition >= shuffledIndices.length) {
            shuffledIndices = _shuffle(Array.from({ length: TEMPLATES.length }, (_, i) => i));
            shufflePosition = 0;
        }
        const idx = shuffledIndices[shufflePosition];
        shufflePosition++;
        const sender = _getSender(TEMPLATES[idx].impact);
        return { ...TEMPLATES[idx], sender: sender.title ? `${sender.name}, ${sender.title}` : sender.name, senderName: sender.name, senderTitle: sender.title };
    }

    function _getDominantAction(counts) {
        if (!counts) return null;
        let max = 0, dominant = null;
        for (const [action, count] of Object.entries(counts)) {
            if (count > max) { max = count; dominant = action; }
        }
        return dominant;
    }

    return { generateMessage, reset };
})();
