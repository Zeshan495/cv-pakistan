# Research notes: how CVs are written and screened in Pakistan

This is a short summary of the research behind `src/data/pakistan.js`. It paraphrases public guidance from career sites, universities, government bodies and recruiters, together with common practice in the Pakistani job market. It is general guidance, not legal advice. Always follow the instructions in the specific job advertisement.

## 1. Conventions by sector

| Aspect | Private sector / multinationals | Government (FPSC, PPSC, SPSC, KPPSC, BPSC, NTS) | Overseas: Gulf (UAE, KSA, Qatar) | Overseas: West (UK, US, EU, CA, AU) |
|---|---|---|---|---|
| Length | 1 page (freshers), 2 pages (experienced) | Whatever the form needs; CV is supporting | 2 pages, 3 tolerated for senior roles | 1-2 pages |
| Photo | Optional. Common locally, rarely required by MNCs and software houses | Passport photos go with the application form | Customary: professional headshot | Leave it out |
| Father's name, CNIC, DOB, domicile | Leave out | **Required**. Must match CNIC and domicile certificate | Nationality, passport, visa status and notice period expected. DOB optional | Leave out |
| Religion, marital status | Leave out | Only if the form asks | Sometimes included; optional | Leave out |
| Format | PDF; single column for portals | Online form plus attested documents | PDF/DOCX, ATS-safe single column | DOCX or PDF, ATS-safe |
| Extras | LinkedIn, GitHub/portfolio | Division/marks exactly as on certificates; quota/domicile | HEC + MOFA attested degree, GCC driving licence | LinkedIn |

Key points:
- **Personal details.** Older Pakistani "biodata" CVs list father's name, CNIC, date of birth, religion, marital status and domicile. Current private-sector advice is to drop all of these and keep only name, phone with country code, a professional email, city and LinkedIn. Public-sector recruitment still asks for them, through the commission's own forms and biodata proformas. That is why the app's schema keeps these fields optional and hides them when empty.
- **Phone.** Use `+92 3XX XXXXXXX`. Recruiters very often contact candidates on WhatsApp, so give a WhatsApp-reachable number.
- **Dates.** Short forms like "2020-22" are common in local CVs. Full month and year are clearer and parse better.
- **Clichés.** Local guides warn against "hardworking", "team player" and similar empty words. Use action verbs and results instead. Put "references available on request" rather than listing referees.
- **File.** Send a PDF, print on A4, and keep a DOCX copy because some agencies and older ATS want Word files.

## 2. ATS and portals

- Large Pakistani employers (banks, telcos, FMCG multinationals) and multinationals mostly use enterprise ATS such as **Workday, Oracle Taleo and SAP SuccessFactors**. Software houses often use **Greenhouse, Lever or Workable**. Local boards (Rozee.pk, BrightSpyre, Mustakbil) run their own filters and ATS feeds.
- ATS-safe practice: single column; standard headings (Summary, Experience, Education, Skills); no tables, text boxes, icons or images for contact details; keywords from the job ad written exactly as given (e.g. "IFRS", "SAP FICO", "React"); no photo.
- Many Pakistani CVs are built from two-column Canva-style templates, which parse badly. The app should offer at least one strictly ATS-friendly template and flag photos and complex layouts in its ATS check (see `atsRules`).
- Government recruitment goes through official portals: the **National Jobs Portal (njp.gov.pk)** for federal posts, plus the online systems of FPSC, PPSC, SPSC, KPPSC, BPSC and the AJK/GB commissions. In these cases the CV only supports the online form.

## 3. Overseas (Gulf) notes

- Gulf CVs usually include nationality and visa/availability status. Quota systems such as Emiratisation and Saudisation make nationality relevant. A professional photo is customary, and two pages is normal.
- Degrees need **HEC attestation** followed by **MOFA attestation**, and then the destination embassy or consulate where required. Stating "HEC and MOFA attested" on the CV shows the candidate is ready to move.
- Use official channels: the **Overseas Employment Corporation (OEC)**, a government agency, and licensed Overseas Employment Promoters regulated by the **Bureau of Emigration & Overseas Employment (BEOE)**, which also publishes verified foreign job demands. Emigrants complete Protector of Emigrants formalities.
- For blue-collar and technical roles (drivers, electricians, AC technicians), list the licence type (LTV/HTV, GCC licence), NAVTTC/TEVTA trade certificates, years of hands-on experience and safety (HSE) training.

## 4. Education and grading

- **School:** Matric/SSC (Science, Arts, Computer) or Cambridge O Levels. **College:** Intermediate/HSSC: FSc Pre-Engineering, FSc Pre-Medical, ICS, ICom, FA, or A Levels. Exams are run by provincial **BISE** boards (Lahore, Rawalpindi, Gujranwala, Faisalabad, Multan, Peshawar, Mardan, Hyderabad, Sukkur, Quetta and others), Karachi's BSEK/BIEK, **FBISE**, **AKU-EB**, or Cambridge/Edexcel.
- **Higher education:** HEC has moved to the 4-year BS as the standard bachelor's. The 2-year BA/BSc has been phased out and the **Associate Degree (ADP)** replaces it. Masters (MBA, MS, MSc), MPhil (18 years) and PhD follow. Professional degrees include MBBS, BDS, Pharm-D, DPT, DVM, BE/BSc Engineering (PEC-accredited), LLB (5-year) and B.Arch. Technical diplomas include DAE.
- **Professional qualifications:** CA (ICAP), ACCA, CMA (ICMA), CFA, JAIBP (IBP), PMP, CCNA. Registration with the **PEC** (engineers), **PMDC** (doctors), **PNC** (nurses) or the **Pharmacy Council** is an important CV line in those professions.
- **Grades:** Universities use **CGPA out of 4.00**. Boards use **percentage** plus letter grades (A+ for 80%+, A for 70-79, B for 60-69, C for 50-59, D for 40-49, E for 33-39). Older certificates and government forms use **divisions** (1st, 2nd, 3rd). The app supports `CGPA | Percentage | Division | Grade`. Write the scale too, for example "3.45/4.00".

## 5. In-demand sectors and skills (summary)

- **IT and software:** full-stack and frontend (JavaScript/React/Node), mobile (Flutter), QA automation, data analysis (SQL, Power BI, Python), DevOps/cloud, cybersecurity, AI/ML.
- **Freelancing:** Pakistan has one of the world's largest freelancer populations. Web development, graphic design, digital marketing/SEO, content writing and video editing on Upwork and Fiverr are key. Government-backed DigiSkills.pk trains freelancers.
- **Banking and finance:** relationship management, Islamic banking, KYC/AML, accounting/tax (FBR, IFRS, SAP), CA/ACCA.
- **Other large employers:** telecom (RF/NOC), FMCG sales and supply chain, textile merchandising (exports), engineering (civil, electrical, mechanical, solar), healthcare (doctors, nurses and pharmacists, with strong Gulf demand), teaching, call centres/BPO, retail, and the public sector.

These sectors set the 33 role templates in `roles`. Each template has a skills list, an ATS keyword list, a short summary and achievement bullets with PKR or percentage metrics.

## Sources

- ProPakistani, "How to make a CV": https://propakistani.pk/how-to/how-to-make-a-cv/
- ATS Verification, "For job seekers in Pakistan": https://atsverification.com/for/pakistan/
- Iqra University Islamabad, "How to write a resume that gets you hired abroad": https://iuisl.iqra.edu.pk/how-to-write-a-resume-that-gets-you-hired-abroad-pakistan/
- LoopCV, "Gulf CV format": https://blog.loopcv.pro/gulf-cv-format/
- Wego, "MOFA attestation Pakistan guide for Gulf jobs": https://blog.wego.com/mofa-attestation-pakistan/
- HEC Degree Attestation: https://www.hec.gov.pk/english/services/students/DAS/Pages/Degree-Attestation.aspx
- Wikipedia, "Academic grading in Pakistan": https://en.wikipedia.org/wiki/Academic_grading_in_Pakistan
- FPSC biodata form and FAQs: https://www.fpsc.gov.pk/faqs
- NACTA sample CV proforma (BS 5-16), showing public-sector personal fields: https://www.nacta.gov.pk/wp-content/uploads/2025/07/CV-BS-5-16.pdf
- National Jobs Portal: https://www.njp.gov.pk/about
- Punjab Public Service Commission: https://ppsc.gop.pk
- KPPSC: https://www.kppsc.gov.pk/
- Balochistan PSC: https://bpsc.gob.pk
- Bureau of Emigration & Overseas Employment: https://beoe.gov.pk
- Dawn, emerging careers: https://www.dawn.com/news/1881953
- ProPakistani, OEC medical jobs in Saudi Arabia: https://propakistani.pk/2024/12/09/oec-opens-applications-for-medical-jobs-in-saudi-arabia/
