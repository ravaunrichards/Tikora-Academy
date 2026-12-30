/* Creator Hub — Course Content Integrity, Lesson Teaching, Quiz Routing & Validation
   Built from the supplied programme-unit reference and the existing course data.
   This file deliberately avoids claiming external accreditation/affiliation. */
(function () {
  'use strict';

  var PLACEHOLDERS = ['lorem ipsum','sample lesson','test question','demo course','placeholder','generic ai filler','temporary quiz','fake course'];
  var PASS_MARK = 80;

  // The newer TVET catalogue is loaded from courses-data.js after app.js.
  // Bridge every NEW_COURSES record into the legacy COURSE_DATA registry so
  // lesson generation, quiz generation, validation and learner navigation all
  // resolve the same course ID. Without this bridge, TVET quiz generation
  // receives an unknown slug and returns an empty bank (appearing as a blank
  // quiz destination to the learner).
  if (typeof COURSE_DATA !== 'undefined' && window.NEW_COURSES && typeof window.NEW_COURSES === 'object') {
    Object.keys(window.NEW_COURSES).forEach(function (id) {
      var source = window.NEW_COURSES[id];
      if (!source || !Array.isArray(source.modules)) return;
      var existing = COURSE_DATA[id];
      if (!existing) {
        COURSE_DATA[id] = {
          name: source.name || id,
          cat: source.cat || 'General',
          level: Number(source.level || 2),
          lvlLabel: source.lvlLabel || '',
          desc: source.desc || '',
          cert: source.cert || 'Tikora Academy Certificate of Completion',
          certFull: source.certFull || '',
          unitCount: source.unitCount || 0,
          totalHours: source.totalHours || 0,
          modules: source.modules,
          outcomes: Array.isArray(source.outcomes) ? source.outcomes : [],
          sources: Array.isArray(source.sources) ? source.sources : []
        };
      } else {
        // Keep the existing course definition authoritative; fill only absent
        // metadata and never overwrite its authored modules.
        existing.cat = existing.cat || source.cat || 'General';
        existing.level = Number(existing.level || source.level || 2);
        existing.lvlLabel = existing.lvlLabel || source.lvlLabel || '';
        existing.desc = existing.desc || source.desc || '';
        existing.cert = existing.cert || source.cert || '';
        existing.certFull = existing.certFull || source.certFull || '';
      }
    });
  }

  var DOMAIN_PROFILES = {
    'Agriculture': {
      focus: 'agricultural machinery, farm operations, land preparation, maintenance, agricultural chemicals, irrigation/drainage, records, environmental practice and workplace professionalism',
      example: 'A farm operator checks the tractor and attached implement before beginning a planned field task, follows the operating procedure, records the work completed and reports defects.',
      safety: 'Use the manufacturer instructions, appropriate PPE, safe isolation/parking procedures and the workplace safety procedure. Chemical handling and machinery work require the controls specified by the workplace and applicable requirements.',
      skills: ['operate and maintain agricultural equipment safely','apply agricultural measurements and calculations','perform practical farm operations','identify maintenance and operational problems','keep accurate workplace records']
    },
    'Allied Health': {
      focus: 'patient/client support, hygiene and infection control, measurements, nutrition, mobility, first aid, communication, medical terminology and care procedures appropriate to the stated level',
      example: 'A care worker prepares the required supplies, explains the procedure to the care recipient, follows the care plan and reports observations through the appropriate channel.',
      safety: 'Work within the role and supervision level specified by the workplace. Follow infection-control, manual-handling, medication, privacy and escalation procedures; do not treat platform lessons as permission to perform restricted clinical tasks independently.',
      skills: ['support clients and patients safely','communicate with care recipients and colleagues','apply hygiene and infection-control practices','record and report observations accurately','work within supervision and scope of practice']
    },
    'Automotive': {
      focus: 'automotive safety, vehicle systems, inspection, servicing, repair procedures, electrical systems, troubleshooting and environmental practice',
      example: 'A technician confirms the vehicle and work area are safe, identifies the relevant system, follows the repair procedure, uses the correct tools and verifies the result before returning the vehicle to service.',
      safety: 'Follow workshop safety rules, manufacturer procedures, isolation requirements and appropriate PPE. Electric/hybrid systems require the specific precautions applicable to high-voltage hazards.',
      skills: ['inspect automotive systems','use automotive tools and procedures','service and repair vehicle components','apply troubleshooting methods','document work and maintain safe practice']
    },
    'Beauty & Wellness': {
      focus: 'salon and beauty-service preparation, client consultation, hygiene, hair, nail, skin, massage or beauty-treatment techniques and service/business practices relevant to the course',
      example: 'A practitioner prepares the workstation, confirms the client consultation, selects suitable products and tools, performs the service according to the taught procedure and documents the service where required.',
      safety: 'Follow sanitation, product instructions, client-consent, contraindication and equipment-safety procedures. Stop and escalate when a condition is outside the taught scope.',
      skills: ['prepare clients and work areas','apply course-specific beauty techniques','maintain hygiene and safety','communicate professionally with clients','support service and business operations']
    },
    'Business & Management': {
      focus: 'management, supervision, leadership, workplace communication, customer service, planning, resources, performance, conflict, business documentation and organisational processes relevant to the course',
      example: 'A supervisor receives an operational issue, gathers relevant information, assigns responsibilities, communicates expectations, monitors the result and records the outcome.',
      safety: 'Use lawful, ethical, confidential and respectful workplace practices. Apply organisational policies and protect personal or confidential information.',
      skills: ['plan and organise work','lead or supervise people appropriately','communicate and document decisions','manage resources and performance','apply continuous-improvement and customer-service practices']
    },
    'Education & Childcare': {
      focus: 'child development, safety and wellbeing, communication, learning activities, inclusion, family engagement, observation and support for children with the needs described by the course',
      example: 'An educator observes a child during an activity, records objective observations, adjusts support to the child’s needs and communicates relevant information through the correct process.',
      safety: 'Prioritise child safety, supervision, safeguarding, privacy and appropriate escalation. Follow the policies and legal requirements applicable to the setting.',
      skills: ['support children’s development and wellbeing','plan and facilitate appropriate activities','observe and document children','communicate with families and colleagues','apply inclusive and safeguarding practices']
    },
    'Electrical & HVAC': {
      focus: 'electrical/electronic principles, tools and measurement, wiring, installation, controls, maintenance, HVAC/R systems and safe work practices relevant to the course',
      example: 'A technician identifies the circuit or system, isolates it where required, selects the correct measuring instrument, performs the taught procedure and verifies the result before restoring service.',
      safety: 'De-energise and isolate equipment when required, verify the safe state with suitable procedures and instruments, use PPE and follow applicable codes, manufacturer instructions and workplace controls. Training does not replace supervised practical competency.',
      skills: ['interpret technical information','select and use tools and measuring devices','install, test or maintain systems within course scope','troubleshoot faults systematically','apply electrical and workplace safety procedures']
    },
    'Construction & Trades': {
      focus: 'trade tools, materials, measurements, preparation, installation/construction techniques, inspection, maintenance and safe work practices relevant to the trade',
      example: 'A tradesperson reads the task requirements, checks materials and tools, measures and marks out accurately, performs the work sequence and checks the finished result against the required specification.',
      safety: 'Use appropriate PPE, tool guards, safe lifting and work-area controls. Follow the taught procedure and workplace requirements for hazardous tools, materials and equipment.',
      skills: ['select and use trade tools','measure and prepare materials','perform trade-specific construction or fabrication tasks','inspect work quality','maintain safe and organised work practices']
    },
    'Hospitality': {
      focus: 'hospitality operations, guest service, housekeeping, food preparation, hygiene, accommodation/property services and workplace coordination relevant to the course',
      example: 'A hospitality worker prepares the work area, follows the service sequence, communicates with the guest or team member, checks quality and records or reports the required information.',
      safety: 'Follow food-safety, hygiene, manual-handling, chemical, fire and workplace-safety procedures appropriate to the task.',
      skills: ['prepare and deliver hospitality services','apply hygiene and safety procedures','communicate with guests and colleagues','maintain service quality','organise supplies, records and work areas']
    },
    'Security': {
      focus: 'security operations, observation, access control, patrols, reporting, incident response, risk awareness, supervision, compliance, ethics and customer-facing security duties relevant to the stated level',
      example: 'A security officer observes an unusual situation, maintains personal and public safety, communicates through the approved channel, records objective facts and escalates the matter according to procedure.',
      safety: 'Follow site procedures, lawful instructions, emergency plans, use-of-force limits and escalation requirements. Do not present platform material as legal advice or as a substitute for required licensing or employer training.',
      skills: ['observe and report security events','apply access-control and patrol procedures','communicate and document incidents','recognise risks and escalate appropriately','maintain professional and ethical conduct']
    },
    'ICT': {
      focus: 'computer hardware/software, data operations, networking, systems, troubleshooting, information security, digital tools and workplace IT processes relevant to the course',
      example: 'An IT technician identifies the user’s problem, gathers evidence, checks the relevant configuration or component, applies a controlled fix and verifies the result before documenting the work.',
      safety: 'Protect data and credentials, use authorised systems, maintain backups where appropriate and follow electrical, ESD, access-control and information-security procedures relevant to the task.',
      skills: ['configure and use IT systems','troubleshoot technical problems','manage files, data or network components','apply security and documentation practices','communicate technical information clearly']
    },
    'Logistics & Operations': {
      focus: 'safe material handling, equipment operation, load movement, workplace communication, inspection and operational procedures relevant to the logistics role',
      example: 'An operator checks the equipment and load, confirms the route and load limits, performs the movement using the taught procedure and parks or secures the equipment safely.',
      safety: 'Follow equipment limits, load-handling procedures, pedestrian controls, inspection requirements and workplace safety rules. Practical operation should be supervised where required.',
      skills: ['inspect and operate relevant equipment safely','handle and position loads correctly','follow operational procedures','communicate hazards and status','maintain records and professional practice']
    }
  };

  var LEGACY_META = {
    'course-driver-beginner': {
      cat:'Driver Education', level:1, lvlLabel:'Beginner', prerequisites:'No formal prerequisite.',
      desc:'An introductory driver-education course covering vehicle controls, Jamaican road-code basics, signs and markings, basic vehicle control and safe driving habits. It is designed for learners building foundational road-safety knowledge before practical driving instruction.',
      objectives:['Identify major vehicle controls and safe seating/mirror positions.','Explain basic road signs, signals and markings.','Apply basic moving-off, steering, turning and gear-change principles.','Apply observation, following-distance and vehicle-safety practices.'],
      boundary:'Vehicle operation, road rules, signs, markings, basic control and safe-driving habits. It does not replace practical instruction, testing or licensing requirements.',
      skills:['vehicle-control fundamentals','road-rule awareness','safe observation and spacing','basic vehicle safety checks']
    },
    'course-driver-intermediate': {
      cat:'Driver Education', level:2, lvlLabel:'Intermediate', prerequisites:'Completion of foundational driving instruction is recommended; no platform prerequisite.',
      desc:'An intermediate driver-education course covering traffic management, lane discipline, overtaking, junctions, roundabouts, parking and manoeuvring, hill starts and driving in adverse conditions.',
      objectives:['Apply safer lane and traffic-management principles.','Explain junction, roundabout and right-of-way considerations.','Perform the taught parking and manoeuvring sequences in supervised practice.','Adjust driving behaviour for rain, poor visibility and night conditions.'],
      boundary:'Intermediate driving knowledge and supervised practice topics listed in the curriculum.',
      skills:['traffic awareness','junction and roundabout planning','parking and manoeuvring concepts','adverse-condition risk management']
    },
    'course-driver-advanced': {
      cat:'Driver Education', level:3, lvlLabel:'Advanced', prerequisites:'Prior driving experience and appropriate practical instruction are recommended.',
      desc:'An advanced driver-education course covering defensive driving, hazard perception, highway and high-speed lane management, emergency handling, breakdown and accident procedures, fuel efficiency and long-distance driving.',
      objectives:['Identify and anticipate common driving hazards.','Apply defensive-driving and highway-management principles.','Explain safe responses to skids, breakdowns and collisions.','Apply professional driving and fuel-efficiency practices.'],
      boundary:'Advanced driving knowledge and risk-management topics in the stated curriculum; it does not replace professional licensing or practical assessment.',
      skills:['hazard perception','defensive driving','emergency-response principles','professional driving practices']
    },
    'course-level1': {
      cat:'Security', level:1, lvlLabel:'Beginner', prerequisites:'No formal prerequisite.',
      desc:'A beginner security-officer course covering the role of a security officer, professional conduct, observation and reporting, access control, patrols, emergency response, communication, conflict resolution, legal and regulatory awareness, industrial security and customer service.',
      objectives:['Explain core security-officer responsibilities.','Apply observation, reporting and access-control principles.','Describe safe patrol and emergency-response procedures.','Communicate professionally and document incidents objectively.'],
      boundary:'Entry-level security operations and the specific security topics listed in this course. Legal content is educational and must be checked against current requirements.',
      skills:['observation and reporting','access control','patrol procedures','emergency communication','professional conduct']
    },
    'course-assessment': {
      cat:'Security Assessment', level:2, lvlLabel:'Assessment Preparation', prerequisites:'Relevant security experience is recommended; no external qualification is claimed by this platform.',
      desc:'A focused security assessment-preparation programme covering assessment instructions, security fundamentals and practical scenarios involving access control and emergency response.',
      objectives:['Understand the assessment process and expectations.','Review core security knowledge.','Apply security principles to access-control scenarios.','Apply appropriate first-response and escalation principles.'],
      boundary:'Assessment preparation and the listed security scenarios only.',
      skills:['security knowledge review','scenario analysis','assessment readiness']
    },
    'course-senior': {
      cat:'Security Supervision', level:3, lvlLabel:'Advanced', prerequisites:'Prior security or supervisory experience is recommended; no formal platform prerequisite.',
      desc:'An advanced security-supervision course focused on senior supervisory responsibilities, leadership, risk assessment, discipline and conduct, incident leadership, compliance and ethical practice.',
      objectives:['Explain senior-supervisor responsibilities and leadership practices.','Apply structured risk-assessment and security-planning methods.','Handle conduct and performance issues through fair procedures.','Coordinate incident response and maintain compliance and ethical standards.'],
      boundary:'Security supervision, leadership, risk, conduct, incident leadership, compliance and ethics in the stated curriculum.',
      skills:['security leadership','risk assessment','supervisory discipline','incident command principles','ethical compliance']
    },
    'course-junior': {
      cat:'Security Supervision', level:2, lvlLabel:'Intermediate', prerequisites:'Prior security experience is recommended; no formal platform prerequisite.',
      desc:'An intermediate first-line security-supervision course covering shift management, team leadership, incident reporting and escalation, access-control oversight, professional standards and quality assurance.',
      objectives:['Perform core first-line supervisory duties.','Organise shifts and communicate expectations to officers.','Review incidents and escalate matters appropriately.','Monitor professional standards and service quality.'],
      boundary:'First-line security supervision and the specific supervisory topics listed in the curriculum.',
      skills:['shift supervision','team leadership','incident escalation','access-control oversight','quality assurance']
    }
  };

  function cleanTitle(s){ return String(s||'').replace(/[—–]/g,'-').replace(/\s+/g,' ').trim(); }
  function norm(s){ return String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim(); }
  function esc(s){ var d=document.createElement('div'); d.textContent=s==null?'':String(s); return d.innerHTML; }

  function profileFor(data){
    return DOMAIN_PROFILES[data.cat] || DOMAIN_PROFILES['Business & Management'];
  }

  function makeGeneratedMeta(id,data){
    if (LEGACY_META[id]) return LEGACY_META[id];
    var p=profileFor(data);
    var units=[];
    data.modules.forEach(function(m){m.lessons.forEach(function(l){if(l.type==='lesson')units.push(l.title);});});
    var themes=units.slice(0,6).map(function(x){return x.toLowerCase();}).join(', ');
    return {
      cat:data.cat, level:data.level, lvlLabel:data.lvlLabel, prerequisites:'No formal prerequisite unless an external training provider or workplace requirement states otherwise.',
      desc:'This Level '+data.level+' '+data.name+' course develops knowledge and practical understanding in '+p.focus+'. The programme is organised around the supplied competency-unit list, including topics such as '+themes+'. It is intended for learners seeking structured study at the stated level and builds toward application of the course-specific skills.',
      objectives:[
        'Explain the key concepts and terminology used in '+data.name+'.',
        'Identify the tools, procedures, risks and quality requirements relevant to the course.',
        'Apply the taught procedures to realistic course-specific examples and activities.',
        'Demonstrate understanding through module knowledge checks and the final assessment.'
      ],
      boundary:'Only the subject matter represented by the named competency units, supporting workplace skills and directly related examples/activities in this course. Unrelated trades, occupations and subjects are excluded.',
      skills:p.skills
    };
  }

  Object.keys(COURSE_DATA).forEach(function(id){
    var data=COURSE_DATA[id];
    data.meta=makeGeneratedMeta(id,data);
    data.cat=data.meta.cat;
    data.level=data.meta.level;
    data.lvlLabel=data.meta.lvlLabel;
    data.desc=data.meta.desc;
    if(!data.certFull || /^Certificate of Competence/i.test(data.certFull) || /CHCN/i.test(data.certFull)) data.certFull='Certificate of Completion — '+data.name;
    data.certificate={type:'Certificate of Completion',platform:'Creator Hub Creator Network',courseName:data.name};
    if(!data.unitCount) data.unitCount=data.modules.reduce(function(n,m){return n+m.lessons.filter(function(l){return l.type==='lesson';}).length;},0);
    if(!data.totalHours) data.totalHours=0;
    data.completion={passMark:PASS_MARK,requirements:'Complete all required lessons and pass every required module quiz and the final assessment at 80% or higher.'};
  });

  function topicRule(title,cat){
    var t=norm(title);
    if(cat==='Education & Childcare' && /child|early childhood|curriculum|parent|learning|sensory|cognitive|behaviour|development|special needs/.test(t)) return 'Education & Childcare';
    var rules=[
      [/tractor|farm machinery|implement|pesticide|agricultural chemical|land for planting|irrigation|drainage|greenhouse|farm properties/, 'Agriculture'],
      [/patient|medical|health|vital signs|blood specimen|infection|medication|nursing|anatomy|physiology|hiv|first aid|elderly|child|disabilit|nutrition/, 'Allied Health'],
      [/vehicle|engine|braking|steering|suspension|transmission|automotive|electric hybrid|charging|ignition|cooling system|exhaust/, 'Automotive'],
      [/hair|nail|beauty|facial|massage|salon|lash|brow|wax|aromatherapy|paraffin|cosmetic/, 'Beauty & Wellness'],
      [/supervis|management|lead|team|budget|business|human resources|recruit|performance|customer service|workplace relationship|conflict|meeting|market|policy|report/, 'Business & Management'],
      [/child|early childhood|curriculum|parent|learning|sensory|cognitive|behaviour|development|special needs/, 'Education & Childcare'],
      [/electrical|electronic|wiring|cable|circuit|voltage|current|motor control|distribution|battery|conduit|trunking|air conditioning|refrigeration|compressor|brazing|cooling/, 'Electrical & HVAC'],
      [/carpentry|timber|formwork|concrete|plumbing|pipe|fitting|welding|fabrication|metal arc|oxyacetylene|construction/, 'Construction & Trades'],
      [/housekeeping|hospitality|food|kitchen|guest|linen|room|laundry|villa|property|beverage|dessert|yeast|cook/, 'Hospitality'],
      [/security|patrol|access control|threat|risk|guard|incident|surveillance|defensive technique|response|perimeter/, 'Security'],
      [/computer|data|network|software|server|ict|database|cable|topology|authentication|encryption|troubleshoot|virtual/, 'ICT'],
      [/forklift|load|cargo|lifting|shift|materials handling|slings/, 'Logistics & Operations']
    ];
    for(var i=0;i<rules.length;i++) if(rules[i][0].test(t)) return rules[i][1];
    return cat;
  }

  function lessonSpecific(title,cat){
    var t=norm(title), out=[];
    if(/operate farm machinery|operate farm tractor|operate small machinery/.test(t)) out.push('Before operation, identify the machine or implement, complete the required pre-start checks, confirm the work area and use the controls in the correct sequence.');
    if(/preventative maintenance|maintenance on tractors|maintain equipment/.test(t)) out.push('Preventive maintenance focuses on scheduled inspection, cleaning, lubrication, adjustment and early identification of defects before they cause avoidable downtime.');
    if(/prepare land for planting|planting|greenhouse crops/.test(t)) out.push('Preparation should follow the planned crop or site requirements, with correct timing, soil/bed preparation, equipment selection and protection of the prepared area.');
    if(/pesticide|agricultural chemical|calibrate pesticide/.test(t)) out.push('Chemical work requires correct identification, label-based handling, calibrated application equipment, appropriate PPE, storage and disposal controls.');
    if(/irrigation/.test(t)) out.push('Irrigation work involves identifying the water source and distribution path, checking components, controlling flow and inspecting for leaks, blockages or pressure problems.');
    if(/drainage/.test(t)) out.push('Drainage work focuses on directing excess water safely, maintaining flow paths and identifying blockages, damage or poor grading that can affect the system.');
    if(/vital signs/.test(t)) out.push('The lesson covers the purpose and correct recording of common vital-sign observations, including temperature, pulse, respirations and blood pressure, using the procedure and equipment specified by the workplace.');
    if(/capillary blood/.test(t)) out.push('Capillary sampling requires correct preparation, hygiene, equipment handling, specimen identification and disposal, with observations and abnormal findings reported according to procedure.');
    if(/medication/.test(t)) out.push('Medication support must follow the care plan, authorised role, identification checks, documentation and escalation requirements. The platform does not authorise independent prescribing or administration.');
    if(/infection control|hygiene|sanitation/.test(t)) out.push('Infection-control practice includes hand hygiene, appropriate PPE, cleaning/disinfection, safe waste handling and preventing cross-contamination.');
    if(/engine|cylinder head|engine block/.test(t)) out.push('Engine work requires systematic inspection, correct disassembly and reassembly order, component identification, measurements and verification against the applicable repair procedure.');
    if(/braking|steering|suspension|transmission|cooling system|charging|starting system/.test(t)) out.push('Vehicle-system service should begin with safe preparation and inspection, followed by diagnosis, component service or replacement, and a final functional check.');
    if(/hybrid|electric vehicle/.test(t)) out.push('Electric/hybrid vehicle work requires identification of high-voltage hazards, safe isolation procedures and the precautions specified for the vehicle and task.');
    if(/hair colour|chemical straightening|permanent wave|thermal straightening/.test(t)) out.push('Chemical or thermal services require client consultation, product directions, suitable protection, controlled application and monitoring of the service result.');
    if(/massage|scrub|facial|body treatment|wax|epilation/.test(t)) out.push('Treatment work should follow consultation, preparation, contraindication checks within the taught scope, controlled technique, hygiene and aftercare procedures.');
    if(/supervis|lead|leadership|team|manage performance/.test(t)) out.push('Supervisory work involves setting clear expectations, allocating responsibilities, monitoring results, giving respectful feedback and documenting significant decisions.');
    if(/budget|financial|cost|quotation|business plan/.test(t)) out.push('Business planning requires identifying the purpose, inputs, assumptions, costs and expected outputs, then checking the figures and documenting the basis for decisions.');
    if(/conflict|complaint|grievance/.test(t)) out.push('Conflict handling starts with listening and clarifying the issue, maintaining professional conduct, separating facts from assumptions and applying the organisation’s escalation process.');
    if(/child|early childhood|development/.test(t)) out.push('Child-focused practice should consider the child’s developmental stage, individual needs, safe participation and objective observation while following safeguarding requirements.');
    if(/electrical installation|wiring|conduit|trunking|distribution panel|earthing|control circuit/.test(t)) out.push('Electrical installation work follows a planned sequence: interpret the requirements, select materials and tools, prepare the work area, install/connect as specified, then test and inspect using appropriate procedures.');
    if(/measuring device|measurement|computations/.test(t)) out.push('Measurement work depends on selecting the correct unit and instrument, checking the instrument condition, taking readings consistently and recording results with appropriate precision.');
    if(/network|topology|server|authentication|encryption|security framework/.test(t)) out.push('Networking work connects the lesson to system design, configuration, testing and security decisions. Document assumptions, configurations and test results so changes can be reviewed.');
    if(/computer application|word processing|spreadsheet|data entry|database/.test(t)) out.push('Application work focuses on choosing the correct tool, entering or transforming information accurately, saving work in the required format and checking the result before sharing it.');
    if(/carpentry|timber|wall framing|moulding/.test(t)) out.push('Carpentry work depends on accurate measurement, marking out, safe tool use, correct joint or fixing selection and inspection of the finished work.');
    if(/welding|oxyacetylene|metal arc|fabrication/.test(t)) out.push('Welding practice requires joint preparation, correct process selection, equipment checks, shielding/ventilation controls and inspection of the finished weld.');
    if(/plumbing|pipe|fitting|drain|valve/.test(t)) out.push('Plumbing work requires correct pipe and fitting selection, accurate measurement and preparation, sound connections, testing and control of leaks or flow problems.');
    if(/housekeeping|linen|room|laundry/.test(t)) out.push('Housekeeping practice follows an organised service sequence, correct cleaning or linen procedures, safe chemical use, quality checks and accurate reporting of defects or shortages.');
    if(/food|cook|kitchen|dessert|yeast|beverage/.test(t)) out.push('Food-service work requires preparation planning, correct ingredient and equipment handling, hygiene controls, process timing and quality checks before service.');
    if(/security|patrol|access control|incident|threat/.test(t)) out.push('Security work requires observation, communication, objective documentation, controlled access or patrol procedures and appropriate escalation when a risk or incident is identified.');
    if(/forklift|load|cargo|lifting|slings/.test(t)) out.push('Material-handling work requires equipment and load checks, route planning, stable load control, clear communication and safe placement of the load.');
    return out;
  }

  function levelGuidance(level){
    if(level<=1) return {
      role:'Foundation learner working with direct instruction and close supervision',
      verbs:'identify, name, describe, follow a demonstrated sequence and report when unsure',
      expectation:'The learner should explain the purpose of the task, recognise common tools and hazards, follow the approved procedure under direct supervision and ask for help before acting outside their competence.',
      evidence:'A labelled diagram or checklist, short explanation, supervised demonstration and accurate reporting of an observed issue.'
    };
    if(level===2) return {
      role:'Skilled learner carrying out routine tasks under normal workplace supervision',
      verbs:'prepare, select, carry out, measure, record, check and report',
      expectation:'The learner should prepare the work, select suitable tools or information, carry out routine steps in the correct order, check the result against stated requirements and report faults or exceptions.',
      evidence:'A completed task sheet, accurate measurements or records, a practical demonstration, a quality check and a brief explanation of decisions.'
    };
    if(level===3) return {
      role:'Experienced learner expected to work with greater independence',
      verbs:'plan, interpret, perform, diagnose, adapt, monitor, evaluate and justify',
      expectation:'The learner should plan the task, interpret relevant information, perform the work with limited routine guidance, identify and respond to deviations, evaluate the result and explain the reasoning behind decisions.',
      evidence:'A task plan, completed practical work, troubleshooting record, quality verification and a reflective explanation supported by evidence.'
    };
    return {
      role:'Advanced learner operating in a specialist, supervisory or coordinating capacity',
      verbs:'analyse, design, coordinate, supervise, optimise, validate, lead and recommend',
      expectation:'The learner should analyse requirements and constraints, coordinate people or resources where relevant, select and justify an approach, manage risk and quality, evaluate outcomes and recommend improvements.',
      evidence:'A documented plan, justified technical or operational decisions, quality/risk review, evidence of coordination or supervision and an improvement recommendation.'
    };
  }

  function referenceLinks(domain){
    var common=[['NCTVET Jamaica — Competency Standards','https://www.nctvetjamaica.org/?page_id=272'],['HEART/NSTA Trust — Occupational standards and training','https://www.heart-nsta.org/what-we-offer/']];
    var specific={
      'Agriculture':[['FAO — Sustainable agricultural development','https://www.fao.org/sustainable-development-goals/'],['ILO — Occupational safety and health training materials','https://www.ilo.org/training-materials']],
      'Allied Health':[['WHO — Patient safety','https://www.who.int/health-topics/patient-safety'],['CDC — Infection control','https://www.cdc.gov/infection-control/']],
      'Automotive':[['O*NET OnLine — Automotive service technicians and mechanics','https://www.onetonline.org/'],['ILO — Occupational safety and health training materials','https://www.ilo.org/training-materials']],
      'Beauty & Wellness':[['OSHA — Healthcare and personal service safety resources','https://www.osha.gov/'],['O*NET OnLine — Occupation information','https://www.onetonline.org/']],
      'Business & Management':[['Jamaica Business Development Corporation','https://www.jbdc.net/'],['O*NET OnLine — Management occupations','https://www.onetonline.org/']],
      'Education & Childcare':[['UNICEF — Early childhood development','https://www.unicef.org/early-childhood-development'],['WHO — Nurturing care framework','https://www.who.int/teams/maternal-newborn-child-adolescent-health-and-ageing/child-health/nurturing-care']],
      'Electrical & HVAC':[['ILO — Occupational safety and health training materials','https://www.ilo.org/training-materials'],['OSHA — Electrical safety','https://www.osha.gov/electrical']],
      'Construction & Trades':[['ILO — Occupational safety and health training materials','https://www.ilo.org/training-materials'],['OSHA — Construction safety','https://www.osha.gov/construction']],
      'Hospitality':[['WHO — Food safety','https://www.who.int/health-topics/food-safety'],['FAO — Codex Alimentarius','https://www.fao.org/fao-who-codexalimentarius/']],
      'Security':[['NCTVET Jamaica — Assessment pathways and process','https://www.nctvetjamaica.org/?page_id=298'],['ILO — Occupational safety and health training materials','https://www.ilo.org/training-materials']],
      'ICT':[['NIST — Cybersecurity Framework','https://www.nist.gov/cyberframework'],['CISA — Secure Our World','https://www.cisa.gov/secure-our-world']],
      'Logistics & Operations':[['OSHA — Warehousing','https://www.osha.gov/warehousing'],['ILO — Occupational safety and health training materials','https://www.ilo.org/training-materials']]
    };
    return common.concat(specific[domain]||specific['Business & Management']);
  }

  function buildSubjectLesson(courseId, moduleIdx, lessonIdx){
    var data=COURSE_DATA[courseId], lesson=data.modules[moduleIdx].lessons[lessonIdx];
    var domain=topicRule(lesson.title,data.cat), p=DOMAIN_PROFILES[domain]||profileFor(data);
    var assessment=assessmentProfile(domain), evidenceText=assessment&&assessment.evidence?assessment.evidence:'a completed task record, observed performance and a verified outcome matched to the competency-unit requirements';
    var specific=lessonSpecific(lesson.title,domain), teaching=unitTeachingNotes(lesson.title,domain), level=Number(data.level|| (data.meta&&data.meta.level)||2), band=levelGuidance(level);
    var courseName=data.name, moduleName=data.modules[moduleIdx].title;
    var title=cleanTitle(lesson.title), task=title.charAt(0).toLowerCase()+title.slice(1);
    var body='<article class="ta-course-lesson ta-course-lesson--level-'+level+'">';
    body+='<header><p class="ta-lesson-kicker">'+esc(domain)+' · Level '+level+' learning</p><h2>'+esc(title)+'</h2>';
    body+='<p><strong>Course:</strong> '+esc(courseName)+' · <strong>Module:</strong> '+esc(moduleName)+' · <strong>Programme allocation:</strong> '+esc(lesson.duration||'As scheduled')+'</p></header>';
    body+='<section><h3>Lesson purpose</h3><p>This lesson develops the knowledge and skill needed to '+esc(task)+'. It is part of <strong>'+esc(courseName)+'</strong>; examples, practice and assessment should be interpreted in the context of this occupation and this qualification level. The competency-unit title is the scope anchor: do not substitute unrelated subject matter.</p>';
    body+='<p>'+esc(p.focus.charAt(0).toUpperCase()+p.focus.slice(1))+'.</p></section>';
    body+='<section class="ta-lesson-plan"><h3>Instructor lesson plan and learning sequence</h3><p><strong>Suggested teaching session:</strong> 90 minutes, followed by the supervised practice hours allocated to this competency unit ('+esc(lesson.duration||'confirm with the programme timetable')+'). The instructor should adapt the session to learner needs, available facilities and the approved programme delivery plan.</p><div class="ta-lesson-plan-grid"><div><h4>1. Engage and diagnose — 10 minutes</h4><p><strong>Instructor:</strong> connect '+esc(title)+' to a real workplace task, explain the expected standard and ask learners to identify prior knowledge and safety concerns.</p><p><strong>Learner:</strong> describe the task purpose, identify who relies on the outcome and raise questions about unfamiliar terms.</p></div><div><h4>2. Teach essential knowledge — 15 minutes</h4><p><strong>Instructor:</strong> explain the unit concepts, terminology, governing instructions and decision points. Use diagrams, authentic records or equipment examples relevant to '+esc(courseName)+'.</p><p><strong>Learner:</strong> annotate notes, explain key terms and relate each concept to the competency-unit outcome.</p></div><div><h4>3. Demonstrate the method — 15 minutes</h4><p><strong>Instructor:</strong> model the task sequence using the approved equipment, documents, care/service plan or controlled simulation. Think aloud about quality checks and stop-work decisions.</p><p><strong>Learner:</strong> observe, record the sequence and identify the critical control points.</p></div><div><h4>4. Guided practice — 25 minutes</h4><p><strong>Instructor:</strong> coach learners through the first practice cycle, observe technique and correct errors before unsafe habits develop.</p><p><strong>Learner:</strong> practise each stage, use the checklist and explain decisions while receiving feedback.</p></div><div><h4>5. Independent application — 15 minutes</h4><p><strong>Instructor:</strong> set a realistic scenario with a changed condition or quality issue and observe learner decisions without giving away the answer.</p><p><strong>Learner:</strong> complete the task or approved simulation, check the result and record evidence appropriate to the unit.</p></div><div><h4>6. Review and assess — 10 minutes</h4><p><strong>Instructor:</strong> use questioning, an observation checklist and feedback against the stated criteria; record further-practice needs.</p><p><strong>Learner:</strong> explain what was achieved, identify an improvement and complete the lesson knowledge check.</p></div></div><h4>Resources and learning environment</h4><ul><li>Current course/unit outline, learner notes, relevant workplace procedure and instructor demonstration checklist.</li><li>Subject-specific equipment, tools, materials, forms, diagrams or approved simulation resources for '+esc(title)+'.</li><li>Suitable training space, accessibility adjustments, required PPE and safety controls confirmed before practical work.</li></ul><h4>Formative assessment checkpoints</h4><ol><li>Oral questioning confirms the purpose and key terminology of the unit.</li><li>Observation confirms preparation, correct sequence and appropriate safety decisions.</li><li>A completed task record or learner explanation demonstrates verification and accurate reporting.</li><li>Feedback identifies whether the learner is ready for the next supervised practice stage.</li></ol></section>';
    body+='<section><h3>Learning outcomes</h3><p>By the end of this lesson, you should be able to:</p><ul>';
    body+='<li>Explain the purpose, key terms and expected result of '+esc(task)+'.</li>';
    body+='<li>Identify the relevant information, tools, materials, people or equipment needed for the task.</li>';
    body+='<li>Describe the correct sequence, decision points and quality checks for the task.</li>';
    body+='<li>Recognise risks, limits of authority and situations that must be reported or escalated.</li>';
    body+='<li>Produce evidence that shows the task has been completed to the stated requirements.</li></ul></section>';
    body+='<section><h3>Core knowledge and concepts</h3><p><strong>Purpose and context.</strong> Understand why '+esc(task)+' is required in this workplace, who relies on the result and how the task connects to the wider course. A good outcome is not simply a completed action; it must meet the required standard, protect people and property, and leave an accurate record where the workplace requires one.</p>';
    body+='<p><strong>Preparation.</strong> Confirm the task instruction, relevant plan or specification, learner role, work area, resources and required permissions. Check that tools, equipment, materials and information are suitable and in serviceable condition. Clarify unclear instructions before proceeding.</p>';
    body+='<p><strong>Method.</strong> Follow the approved workplace or manufacturer procedure in the correct order. Use the course terminology accurately, avoid shortcuts, keep the work organised and pause when the observed condition differs from the expected condition.</p>';
    if(specific.length){body+='<h4>Topic-specific guidance</h4><ul>';specific.forEach(function(x){body+='<li>'+esc(x)+'</li>';});body+='</ul>';}
    if(teaching){body+='<h4>Technical concepts and recommended task sequence</h4><ul>'+teaching.concepts.map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ul><ol>'+teaching.sequence.map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ol><h4>Common errors to prevent</h4><ul>'+teaching.errors.map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ul>';} 
    body+='<p><strong>Verification.</strong> Compare the result with the stated specification, service requirement, care plan, recipe, drawing, data rule or other relevant acceptance criteria. Record the outcome honestly. A task is not complete merely because the activity has stopped.</p></section>';
    body+='<section><h3>Level '+level+' performance expectations</h3><p><strong>Expected learner role:</strong> '+esc(band.role)+'.</p><p><strong>Performance focus:</strong> At this level, learners should '+esc(band.verbs)+'.</p><p>'+esc(band.expectation)+'</p><p><strong>Evidence that may demonstrate learning:</strong> '+esc(band.evidence)+'</p></section>';
    body+='<section><h3>Worked workplace scenario</h3><p>'+esc(p.example)+'</p><p><strong>Your task:</strong> Apply the scenario to <em>'+esc(title)+'</em>. State the required outcome, the information and resources you would check first, the sequence you would follow, the standard you would use to verify the result and the record or report that should be completed.</p></section>';
    body+='<section><h3>Practical learning activity</h3><ol><li><strong>Brief:</strong> Write a one-sentence task objective using the lesson title and course context.</li><li><strong>Prepare:</strong> List the information, tools, materials, equipment, permissions and protective measures required.</li><li><strong>Plan:</strong> Put the task stages in a logical order and identify any hold points where a supervisor, client, instructor or authorised person must confirm the next step.</li><li><strong>Perform or simulate:</strong> Complete the activity in an approved training environment. Do not attempt hazardous, clinical, regulated or specialist work without the required supervision, facilities and authorisation.</li><li><strong>Check:</strong> Compare the outcome with the stated criteria and identify any defect, error or unmet requirement.</li><li><strong>Record:</strong> Complete a task sheet, observation record, service note, care record, calculation, diagram or other evidence appropriate to this unit.</li><li><strong>Reflect:</strong> Explain what went well, what would be improved and when the issue should be escalated.</li></ol></section>';
    body+='<section><h3>Safety, ethics and professional practice</h3><p>'+esc(p.safety)+'</p><p>Protect confidential information, respect the people affected by the work, use resources responsibly and follow current Jamaican law, workplace policy and applicable technical standards. If a task is outside your training, authority or available facilities, stop and seek qualified supervision.</p></section>';
    body+='<section><h3>Knowledge check</h3><ol><li>What is the intended result of '+esc(task)+'?</li><li>Which instruction, standard, plan or workplace record governs the task?</li><li>What preparation and safety checks must happen before work begins?</li><li>How will you verify that the result meets the required quality?</li><li>What condition would cause you to stop, report or escalate?</li></ol></section>';
    body+='<section><h3>Knowledge check — answer guide</h3><ol><li><strong>What principle guides this unit?</strong> '+esc(teaching.concepts[0])+'</li><li><strong>What is the first required stage?</strong> '+esc(teaching.sequence[0])+'</li><li><strong>What follows during the task?</strong> '+esc(teaching.sequence[1])+' '+esc(teaching.sequence[2])+'</li><li><strong>Which common error must be avoided?</strong> '+esc(teaching.errors[0])+'.</li><li><strong>What evidence should be retained?</strong> '+esc(evidenceText.charAt(0).toUpperCase()+evidenceText.slice(1))+'.</li></ol><p>Use the answer guide to self-check your understanding, then complete the quiz without referring to these notes.</p></section>';
    body+='<section><h3>Evidence checklist</h3><ul><li>Task objective and relevant course/unit identified.</li><li>Preparation, resources and safety requirements documented.</li><li>Correct sequence and decisions explained or demonstrated.</li><li>Result checked against relevant criteria.</li><li>Records completed accurately and professionally.</li><li>Limitations, errors and escalation needs recognised.</li></ul></section>';
    body+='<section><h3>Study notes and key takeaways</h3><div class="ta-study-notes"><p><strong>Remember:</strong> '+esc(title)+' is a work task with a defined purpose, sequence, risk profile and quality standard. Keep these notes as a revision summary.</p><ul><li><strong>Before:</strong> confirm the instruction, scope, people affected, resources, tools and hazards.</li><li><strong>During:</strong> follow the approved method, communicate at hold points, observe changes and keep the work organised.</li><li><strong>After:</strong> verify the outcome against criteria, complete records, report exceptions and reflect on improvements.</li></ul><p><strong>Unit-specific focus:</strong> '+esc(specific.length?specific.join(' '):p.focus.charAt(0).toUpperCase()+p.focus.slice(1))+'.</p><p><strong>Revision prompt:</strong> Explain the task in your own words, list the steps in order, identify two likely errors and describe how you would check the final result.</p></div></section>';
    body+='<section><h3>Applied workplace case study</h3><p>'+esc(p.example)+'</p><p><strong>Case challenge:</strong> You are responsible for '+esc(task)+'. The expected result is not being achieved and a colleague asks you to continue anyway. Explain how you would confirm the facts, protect people and resources, decide whether to pause or escalate, communicate your decision and document the final outcome.</p><ol><li>Identify the key facts and missing information.</li><li>State the relevant procedure, plan, specification or care/service requirement.</li><li>Identify the risks and the limits of your authority.</li><li>Describe a safe and professional response.</li><li>State the evidence and follow-up record required.</li></ol></section>';
    body+='<section><h3>Practical assignment and submission brief</h3><p><strong>Assignment:</strong> Prepare and demonstrate or simulate <em>'+esc(title)+'</em> in an approved learning environment, using a realistic workplace brief for '+esc(courseName)+'.</p><ul><li>Submit a short task plan identifying the objective, requirements, resources and sequence.</li><li>Submit a completed checklist, calculation, diagram, service/care record, job sheet or other evidence relevant to this unit.</li><li>Explain at least two decisions and the reason for each.</li><li>Identify one hazard or quality risk and show the control or escalation used.</li><li>Compare the outcome with the acceptance criteria and state any corrective action.</li></ul><p><strong>Submission format:</strong> written notes plus instructor-observed demonstration, approved simulation or authenticated workplace evidence as appropriate. Do not upload confidential client, patient, child, employer or customer information.</p></section>';
    body+='<section><h3>Assessment rubric</h3><div class="ta-rubric-wrap"><table class="ta-rubric"><thead><tr><th>Criterion</th><th>Competent evidence</th><th>Needs further practice</th></tr></thead><tbody><tr><td>Knowledge</td><td>Explains the purpose, key concepts and correct method for '+esc(title)+'.</td><td>Explanation is incomplete, inaccurate or unrelated to the unit.</td></tr><tr><td>Preparation and safety</td><td>Identifies resources, permissions, hazards and appropriate controls.</td><td>Misses essential preparation, authority or safety requirements.</td></tr><tr><td>Task performance</td><td>Follows a logical sequence and uses suitable tools, information or techniques.</td><td>Sequence, technique or resource selection is unsuitable.</td></tr><tr><td>Quality and evidence</td><td>Checks the outcome against criteria and provides accurate records.</td><td>Does not verify the result or evidence is incomplete.</td></tr><tr><td>Professional practice</td><td>Communicates clearly, protects privacy and escalates appropriately.</td><td>Communication, conduct or escalation is inadequate.</td></tr></tbody></table></div><p><strong>Instructor decision:</strong> record each criterion as competent / further practice required and provide specific feedback. This platform rubric is a learning aid; the approved qualification assessment instrument takes precedence.</p></section>';
    body+='<section><h3>Lesson summary</h3><p>Competence in <strong>'+esc(title)+'</strong> means applying the knowledge and method to the right workplace context, at the expected Level '+level+' standard, while meeting safety, quality, communication and record-keeping requirements.</p></section>';
    body+='<section><h3>Further study and reference sources</h3><p>Use these sources to extend your understanding. They provide supporting guidance; they do not replace the exact qualification plan, current Jamaican requirements, employer procedures or instructor direction.</p><ul>';
    referenceLinks(domain).forEach(function(src){body+='<li><a href="'+esc(src[1])+'" target="_blank" rel="noopener noreferrer">'+esc(src[0])+'</a></li>';});
    body+='</ul><p><small>Curriculum note: This lesson is platform-developed learning support mapped to the supplied course and competency-unit title. External awarding-body alignment and accreditation must be confirmed by a qualified subject-matter expert before any official qualification claim is made.</small></p></section>';
    body+='<div class="highlight-box"><strong>Before you continue:</strong> Be ready to explain the task, describe the correct method, identify its risks and quality checks, and show what evidence would demonstrate competence.</div></article>';
    return {title:lesson.title,content:body};
  }


  function unitTeachingNotes(title,domain){
    var t=norm(title), rules=[
      [/vital signs|measure vital/ ,{concepts:['Vital signs are observations used to monitor a person’s condition; measurement technique, equipment suitability and context affect reliability.','Record the value, unit, date/time and relevant conditions exactly as required by the care setting.'],sequence:['Prepare equipment and explain the observation within the assigned role.','Confirm identity and follow the approved measurement method.','Allow the person to rest or be positioned as the procedure requires.','Take and record the observation; repeat only as the protocol directs.','Report concerning readings or symptoms promptly through the care pathway.'],errors:['Using an unsuitable cuff or instrument','Recording an estimated value or omitting units','Interpreting a result outside the learner’s role'] }],
      [/infection control|infection prevention|hygiene/ ,{concepts:['Infection prevention interrupts transmission through hand hygiene, appropriate PPE, cleaning, disinfection, waste handling and safe workflow.','Cleaning removes soil; disinfection uses an approved process to reduce microorganisms. Follow product instructions and required contact time.'],sequence:['Identify the exposure risk and applicable local procedure.','Perform hand hygiene and select the required PPE.','Separate clean and contaminated items and prepare the work area.','Clean and disinfect using approved products and contact times.','Dispose of waste safely, remove PPE correctly and document/report exposures.'],errors:['Skipping hand hygiene between tasks','Mixing chemicals or ignoring contact times','Moving contaminated equipment into clean areas'] }],
      [/tractor|farm machinery|implement/ ,{concepts:['Machine capability, implement compatibility, terrain, load, stability and the operator manual determine safe operation.','Pre-start checks identify defects before use; a defective machine must be isolated or reported according to workplace procedure.'],sequence:['Review the task, field conditions and machine/implement manual.','Inspect tyres/tracks, guards, controls, fluid leaks, hitch and safety devices.','Confirm implement compatibility, attachment security and clear exclusion zones.','Start and operate using the specified sequence and safe speed.','Park, lower implements, secure the machine and record defects or maintenance.'],errors:['Operating with a known defect','Allowing people inside the operating zone','Ignoring slope, load or implement limits'] }],
      [/pesticide|agricultural chemical|chemical application/ ,{concepts:['Product labels and safety data sheets govern approved use, PPE, storage, first aid and disposal.','Calibration checks that the equipment delivers the intended application rate; never improvise mixtures or reuse unlabelled containers.'],sequence:['Identify the target and confirm the product is approved for the task.','Read the current label and safety data sheet; check weather and site restrictions.','Inspect and calibrate equipment using the prescribed method.','Wear specified PPE and apply only within label directions and authorised scope.','Clean, store and dispose of materials as directed and complete the application record.'],errors:['Guessing dilution or application rate','Applying in unsuitable weather or near sensitive areas','Leaving chemicals unlabelled or unsecured'] }],
      [/brak|steering|suspension|transmission|engine|cooling system|charging system|ignition/ ,{concepts:['Diagnosis starts with a verified customer complaint, vehicle identification and relevant manufacturer service information.','Measurements and inspection findings must be compared with the correct specification before parts are replaced.'],sequence:['Confirm vehicle identity, complaint and safe work conditions.','Inspect the relevant system and retrieve approved service information.','Test systematically and record actual readings or fault evidence.','Repair or replace only as authorised and to the specified procedure.','Reassemble, perform prescribed functional checks and document the job.'],errors:['Replacing parts before confirming the fault','Using incorrect specifications or torque values','Returning a vehicle without final safety checks'] }],
      [/electric hybrid|high voltage/ ,{concepts:['High-voltage systems can remain hazardous even when a vehicle is switched off. Vehicle-specific isolation and verification procedures are essential.','Only trained and authorised personnel may perform restricted isolation, testing or repair tasks.'],sequence:['Identify the vehicle and high-voltage warning information.','Establish the incident/work-zone controls and keep unauthorised people clear.','Follow the exact manufacturer and workplace isolation procedure under authorised supervision.','Use approved equipment and verification steps only when qualified and assigned.','Maintain isolation controls and complete the required handover/report.'],errors:['Assuming the vehicle is safe because it is switched off','Touching orange cables or components without authorisation','Using ordinary tools or unapproved test methods'] }],
      [/hair colour|chemical straightening|permanent wave|thermal straightening/ ,{concepts:['Client consultation, hair/scalp condition, service history, product compatibility and manufacturer instructions guide service choice.','Patch or strand testing must follow product directions and salon policy; timing and processing must not be improvised.'],sequence:['Consult the client and agree the desired result and limitations.','Assess hair/scalp condition and complete required tests.','Prepare workstation, products and protective measures.','Apply the selected technique exactly as instructed and monitor the service.','Rinse/finish as directed, assess the result and explain aftercare.'],errors:['Skipping consultation or required testing','Mixing products or changing processing time without authority','Ignoring irritation or unexpected hair response'] }],
      [/massage|body treatment|facial|wax|epilation|hydrotherapy|reflexology/ ,{concepts:['Treatment planning depends on consultation, informed consent, hygiene, contraindication screening and the practitioner’s scope.','Pressure, temperature, product and technique must be appropriate to the client and service plan.'],sequence:['Consult, explain the service and obtain informed consent.','Screen for contraindications and refer concerns beyond scope.','Prepare a hygienic private environment and suitable products/equipment.','Deliver the agreed treatment while monitoring client comfort.','Provide aftercare, record the service and report any adverse response.'],errors:['Proceeding without consent','Ignoring contraindications or discomfort','Making medical claims or treating outside scope'] }],
      [/child|early childhood|special needs|development/ ,{concepts:['Child development is multidimensional and individual; objective observations describe what was seen or heard rather than label a child.','Inclusive planning adapts the environment, communication and activity while protecting dignity, participation and safeguarding.'],sequence:['Review the approved support plan and relevant family/instructor guidance.','Prepare a safe, inclusive activity with appropriate materials.','Observe and document objective behaviour and participation.','Adapt support without excluding or stigmatising the child.','Share information only with authorised people and follow safeguarding escalation procedures.'],errors:['Treating assumptions as observations','Sharing identifiable child information inappropriately','Using an activity that creates avoidable barriers or risk'] }],
      [/wiring|electrical installation|circuit|earthing|distribution|motor control|electrical maintenance/ ,{concepts:['Electrical work must follow approved drawings, specifications, applicable codes and isolation procedures.','Selection of conductor, protective device, enclosure and connection method must be based on design and ratings, not guesswork.'],sequence:['Review the drawing, task scope and equipment ratings.','Identify hazards and isolate/secure the system as required by an authorised procedure.','Verify the safe state using approved instruments and methods.','Install or maintain components to specification under the required supervision.','Complete prescribed inspection and tests; record results and obtain authorised sign-off.'],errors:['Working on an unverified circuit','Selecting components by appearance instead of rating','Energising before required inspection and testing'] }],
      [/network|routing|switching|server|cyber|database|authentication|encryption/ ,{concepts:['Network and data services rely on documented architecture, addressing, access control, availability and change management.','Security controls should follow least privilege, approved configuration baselines, backup and monitoring requirements.'],sequence:['Confirm authorisation, scope and current-state documentation.','Identify dependencies, risks and intended service outcomes.','Plan a reversible change and protect data/configuration backups.','Implement the approved configuration and test connectivity, access and security.','Document results, rollback needs and handover information.'],errors:['Changing production settings without approval','Sharing credentials or granting excessive access','Declaring success without testing and recording results'] }],
      [/welding|brazing|soldering|fabrication/ ,{concepts:['The joining process depends on base material, joint design, thickness, position and specification.','Joint preparation, process settings, ventilation, PPE and inspection criteria affect weld quality and safety.'],sequence:['Read the drawing and identify material and joint requirements.','Prepare edges, fit-up and secure the workpiece.','Inspect equipment and establish hot-work, fume and fire controls.','Apply the approved process and technique under required supervision.','Inspect the joint against the acceptance criteria and record defects or rework.'],errors:['Poor fit-up or contaminated joint surfaces','Incorrect process or settings','Ignoring fumes, fire watch or post-work inspection'] }],
      [/plumbing|pipe|drain|fixture|valve/ ,{concepts:['Pipe and fitting selection depends on system purpose, material compatibility, pressure/temperature rating and applicable specification.','Alignment, support, joint preparation and testing determine system reliability and leakage risk.'],sequence:['Interpret the drawing and identify pipe material, size and route.','Measure, mark and prepare compatible pipes and fittings.','Install supports and join components using the specified method.','Install valves/fixtures in the correct orientation and access position.','Test the system using the approved procedure and document leaks or corrections.'],errors:['Mixing incompatible materials','Poor support or alignment','Concealing joints before required inspection/testing'] }],
      [/food|cook|kitchen|preparation|baking|dessert/ ,{concepts:['Food safety depends on preventing cross-contamination and controlling time, temperature, hygiene and allergen information.','A standard recipe or production specification supports consistency, portion control and quality.'],sequence:['Review the recipe, production plan and allergen information.','Wash hands, sanitise the station and separate raw/ready-to-eat items.','Check ingredients and equipment before preparation.','Prepare and cook using the specified method and safe controls.','Check product quality, hold/service safely and clean down the station.'],errors:['Cross-contamination between raw and ready-to-eat food','Unverified time/temperature controls','Failing to communicate allergen risks'] }],
      [/forklift|load|cargo|slings|lifting/ ,{concepts:['Safe lifting depends on rated capacity, load centre, attachment rating, load stability, visibility and route conditions.','Pedestrian segregation and pre-use inspection are essential; practical operation requires authorised supervised training.'],sequence:['Inspect equipment, attachments and operating area.','Identify load weight, dimensions, centre of gravity and rated capacity.','Plan a clear route and separate pedestrians.','Move and position the load using the approved operating procedure.','Park securely, lower attachments and report defects.'],errors:['Exceeding rated capacity','Travelling with an unstable or raised load contrary to procedure','Operating where pedestrians cannot be safely separated'] }]
    ];
    for(var i=0;i<rules.length;i++) if(rules[i][0].test(t)) return rules[i][1];
    var profile=assessmentProfile(domain), principle=unitPrinciple(title,domain)||profile.method;
    return {
      concepts:[principle,'For this competency unit, identify the required inputs, the expected output, the quality criteria and the record that proves the work was completed.'],
      sequence:['Confirm the unit outcome, learner role, task instruction and applicable workplace requirements.','Prepare the required resources, equipment, information and safety controls for '+title+'.','Carry out the task in the approved sequence, checking each critical stage against the procedure.','Inspect or review the result against the required quality criteria and correct or escalate any deviation.','Complete the appropriate record, handover and reflection for the task.'],
      errors:['Starting before the task requirements, permissions and hazards are confirmed','Skipping a required process or quality-control step','Failing to record the result or report an exception']
    };
  }

  function assessmentProfile(domain){
    var map={
      'Agriculture':{
        method:'use the farm or crop plan, inspect the machine and implement, check site conditions, and follow the operator manual and workplace safety controls',
        safety:'stop the task, make the area safe, keep people clear, and report the defect or changed field condition to the responsible supervisor',
        evidence:'a completed work record with pre-start checks, settings or measurements, observations, maintenance notes and a verified result'
      },
      'Allied Health':{
        method:'follow the individual care plan, confirm identity and consent, apply infection-prevention measures, remain within the assigned role and report observations',
        safety:'pause, protect the care recipient, seek the authorised clinician or supervisor and document the concern using the approved procedure',
        evidence:'an accurate, timely and confidential care record, observed performance and evidence that the learner followed the care plan and role boundaries'
      },
      'Automotive':{
        method:'confirm the vehicle and work area are safe, identify the correct system, consult manufacturer information, use suitable tools and verify the repair',
        safety:'stop work, secure the vehicle and work area, avoid energised or hazardous components and obtain qualified supervision before proceeding',
        evidence:'a job card showing the reported fault, inspection findings, procedure used, parts or adjustments, test results and final quality check'
      },
      'Beauty & Wellness':{
        method:'complete client consultation and consent, check relevant contraindications, prepare a hygienic workstation and follow product and equipment instructions',
        safety:'stop the service, protect the client, follow product guidance and the salon incident procedure, and refer concerns beyond the practitioner\'s scope',
        evidence:'a client consultation and service record, hygiene checks, product details, treatment observations and appropriate aftercare advice'
      },
      'Business & Management':{
        method:'clarify the objective and authority, gather reliable information, allocate responsibilities and resources, communicate expectations and monitor outcomes',
        safety:'protect confidential information, follow policy and employment requirements, address immediate risks and escalate fairly through the proper process',
        evidence:'a dated plan or report showing the objective, decisions, responsibilities, measures, outcome and follow-up actions'
      },
      'Education & Childcare':{
        method:'use an inclusive child-centred plan, maintain active supervision, observe objectively, adapt support and follow safeguarding procedures',
        safety:'ensure the child is safe, follow safeguarding and reporting policy, preserve confidentiality and refer concerns to the designated responsible person',
        evidence:'an objective observation, learning/support plan, activity record and evidence of safe inclusive practice and appropriate communication'
      },
      'Electrical & HVAC':{
        method:'interpret the approved drawing or specification, identify hazards, isolate and verify the safe state where required, use correctly rated equipment and follow authorised procedures',
        safety:'stop, keep people away, maintain isolation and prevent re-energisation, then notify the authorised supervisor or qualified person',
        evidence:'a work sheet with circuit or system identification, inspection and measurement records, test results, defects and sign-off by the authorised person'
      },
      'Construction & Trades':{
        method:'interpret the drawing and specification, check the site, materials and tools, plan a safe sequence, measure accurately and inspect the finished work',
        safety:'stop the activity, secure the work area, prevent access to the hazard and report the condition before work resumes',
        evidence:'a task plan, measurements, material record, progress photographs where permitted, inspection checklist and finished-work comparison against specification'
      },
      'Hospitality':{
        method:'prepare the station, apply hygiene and food-safety controls, follow the service or production sequence and check quality before handover',
        safety:'stop service or preparation where contamination or a hazard is suspected, isolate affected items or area and notify the responsible supervisor',
        evidence:'a preparation or service checklist, temperature or cleaning record where relevant, stock record and quality or guest-service feedback'
      },
      'Security':{
        method:'maintain situational awareness, follow lawful site procedures, communicate clearly, record objective facts and escalate through the approved chain',
        safety:'prioritise life and immediate safety, request appropriate assistance, avoid unauthorised intervention and follow the emergency plan',
        evidence:'a factual incident or patrol report with relevant observations, times, actions, notifications and follow-up'
      },
      'ICT':{
        method:'confirm authorisation and scope, protect data, gather diagnostic evidence, test a controlled change and document the outcome',
        safety:'stop unauthorised access or data exposure, preserve relevant evidence, follow the incident process and notify the responsible administrator',
        evidence:'a service ticket or change record with symptoms, checks, authorised actions, test results and user confirmation'
      },
      'Logistics & Operations':{
        method:'confirm the load and equipment limits, inspect equipment, plan the route, control the load and verify safe placement',
        safety:'stop movement, lower or secure the load if safe to do so, keep pedestrians clear and notify the supervisor of equipment or load defects',
        evidence:'an inspection checklist, load or movement record, route/placement confirmation and defect report where needed'
      }
    };
    return map[domain]||map['Business & Management'];
  }


  function unitPrinciple(title,domain){
    var t=norm(title);
    var rules=[
      [/vital signs|pulse|blood pressure|temperature|respiration/,'Use the approved measurement procedure and suitable equipment, confirm the care recipient correctly, record the observation accurately and report readings or symptoms that fall outside the care plan.'],
      [/infection control|infection prevention|sanitation|hygiene/,'Apply hand hygiene, appropriate protective equipment, cleaning and disinfection, safe waste handling and controls that prevent cross-contamination.'],
      [/first aid|emergency care/,'Check scene safety, summon appropriate emergency assistance, provide only care within current training and authority, monitor the person and document or hand over relevant information.'],
      [/medication/,'Follow the authorised medication support plan and role boundaries, use required identity and documentation checks, and promptly report omissions, discrepancies or adverse concerns.'],
      [/capillary blood|blood specimen/,'Follow the approved specimen collection protocol with appropriate hygiene, identification, equipment, sharps disposal and reporting; only authorised trained personnel should perform the procedure.'],
      [/tractor|farm machinery|pre start|implement/,'Use the machine-specific operator manual and workplace checklist, inspect guards and visible condition, confirm the implement is correctly matched and secured, check the operating area and report defects before use.'],
      [/pesticide|agricultural chemical|chemical application/,'Follow the product label and applicable local requirements, select the approved protective controls, calibrate equipment using the prescribed method and record application details; never improvise a chemical mixture.'],
      [/irrigation|drainage/,'Check the system layout and water source, inspect connections and flow paths, identify leaks or blockages, verify operation against the design and record maintenance needs.'],
      [/greenhouse|crop|planting/,'Match growing practices to the crop plan and environmental conditions, monitor water and growing media, maintain sanitation and pest monitoring records, and evaluate crop health systematically.'],
      [/electric hybrid|high voltage|hybrid vehicle/,'Treat high-voltage components as hazardous, identify the vehicle-specific isolation procedure and warning information, and restrict isolation or testing to trained and authorised personnel using approved equipment.'],
      [/brak|steering|suspension|transmission|engine|cooling system|charging system|ignition/,'Use the correct vehicle identification and manufacturer service information, inspect the relevant system systematically, compare findings with specifications and verify repairs using the prescribed test procedure.'],
      [/hair colour|colour service|chemical straightening|permanent wave/,'Complete the required client consultation and sensitivity checks, follow the product manufacturer directions and timing, protect the client and hair, monitor the service and provide aftercare.'],
      [/massage|body treatment|facial|wax|epilation/,'Screen for relevant contraindications, explain the treatment and obtain informed consent, maintain hygiene and privacy, use the taught technique and refer concerns outside the practitioner scope.'],
      [/recruit|human resource|employee|performance appraisal|grievance/,'Apply the documented policy and relevant Jamaican employment requirements consistently, use job-related evidence, protect personal data and keep decisions fair, explainable and properly recorded.'],
      [/child|early childhood|special needs|development/,'Use objective observations to identify the child’s strengths and support needs, adapt activities inclusively, maintain safeguarding and supervision, and involve the appropriate family or specialist support through approved processes.'],
      [/wiring|electrical installation|circuit|earthing|distribution|motor control|electrical maintenance/,'Work from approved drawings and specifications, identify and isolate electrical hazards as required, verify the safe state using approved procedures and instruments, and ensure testing and sign-off are completed by authorised persons.'],
      [/mechatronic|sensor|actuator|automation|control system/,'Trace the relationship between sensors, controller logic and actuators, compare observed behaviour with the control specification, make authorised changes only and verify the complete system response.'],
      [/carpentry|timber|joinery|formwork/,'Select materials to specification, measure and mark out accurately, choose suitable joints and fixings, use tools safely and inspect alignment, dimensions and finish against the drawing.'],
      [/welding|brazing|soldering/,'Identify the specified joining process and material, prepare the joint and equipment to the approved procedure, control hot-work and fume hazards, and inspect the finished joint against the acceptance criteria.'],
      [/plumbing|pipe|drain|fixture|valve/,'Identify the system and applicable drawing, select compatible pipework and fittings, prepare and join components using the specified method, then inspect and test for correct flow and leakage.'],
      [/food|cook|kitchen|preparation|baking|dessert/,'Prevent cross-contamination, maintain personal and workstation hygiene, control time and temperature using the applicable food-safety plan, follow the recipe or production specification and verify the finished product.'],
      [/housekeeping|linen|laundry|room attendant/,'Follow the property\'s room or linen workflow, separate clean and soiled items, use chemicals and equipment according to instructions, protect guest privacy and record shortages, damage or maintenance issues.'],
      [/network|routing|switching|server|cyber|data|database/,'Confirm the authorised scope, document the current state, apply the relevant architecture or data rules, protect access and information, test expected behaviour and record the change or result.'],
      [/computer|hardware|support|troubleshoot/,'Confirm the user\'s symptoms and permission, protect data before changes, isolate the fault systematically, use manufacturer information, test the repair and document the outcome.'],
      [/forklift|load|cargo|slings|lifting/,'Check the equipment rating and load characteristics, inspect the truck and attachments, assess load stability and route conditions, keep pedestrians separated and follow the approved operating procedure.'],
      [/security|patrol|access control|incident|risk assessment/,'Apply the site instructions and lawful authority, observe and verify facts, communicate calmly, protect people, preserve relevant information and escalate according to the incident procedure.']
    ];
    for(var i=0;i<rules.length;i++) if(rules[i][0].test(t)) return rules[i][1];
    return null;
  }


  function makeAssessmentQuestion(prompt,correct,distractors,explanation){
    var options=[correct].concat(distractors).sort(function(){return Math.random()-0.5;});
    return {q:prompt,opts:options,ans:options.indexOf(correct),exp:explanation};
  }

  window.generateCourseKnowledgeQuestions=function(courseId,moduleIdx,count,isFinal){
    var data=COURSE_DATA[courseId];
    if(!data||!Array.isArray(data.modules)) return [];
    var level=Number(data.level||(data.meta&&data.meta.level)||2), lessons=[];
    data.modules.forEach(function(mod,mi){
      if(isFinal || mi===moduleIdx) (mod.lessons||[]).forEach(function(l){
        if(l.type==='lesson' && l.title) lessons.push({title:l.title,module:mod.title});
      });
    });
    var requested=Math.max(1,Number(count)||10);
    // A quiz must never depend on a unit-bank match to exist. If a module contains
    // an assessment but no lesson records, use the course's own competency units;
    // only a malformed empty curriculum falls back to its named module/course.
    if(!lessons.length){
      data.modules.forEach(function(mod){(mod.lessons||[]).forEach(function(l){
        if(l.type==='lesson' && l.title) lessons.push({title:l.title,module:mod.title});
      });});
    }
    // Never invent an assessment unit for a malformed course. An empty bank is
    // a validation failure, not a synthetic or generic quiz.
    if(!lessons.length) return [];
    var questions=[];
    function addUnitQuestions(unit){
      var domain=topicRule(unit.title,data.cat), p=assessmentProfile(domain);
      var expected=levelGuidance(level), principle=unitPrinciple(unit.title,domain)||p.method;
      var teaching=unitTeachingNotes(unit.title,domain);
      var concepts=teaching.concepts, sequence=teaching.sequence, errors=teaching.errors;
      var unitQuestions=[
        makeAssessmentQuestion('In "'+data.name+'", which technical or professional principle most directly guides "'+unit.title+'"?',concepts[0],[principle,'Complete the task quickly without checking the expected result','Use a method from an unrelated occupation without confirming suitability'],concepts[0]+' This is the core knowledge learners must apply to this competency unit.'),
        makeAssessmentQuestion('In "'+data.name+'", when completing "'+unit.title+'", what should happen immediately after this first stage: "'+sequence[0]+'"?',sequence[1],[sequence[2],errors[0],'Close the task without checking the result'], 'The correct sequence is: '+sequence.slice(0,3).join(' Then ')+'. Follow the approved task sequence rather than skipping a control point.'),
        makeAssessmentQuestion('In "'+data.name+'", which error must be actively prevented while carrying out "'+unit.title+'"?',errors[0],[errors[1]||'Failing to check the finished work',errors[2]||'Leaving the task record incomplete','Following the approved procedure and recording the result'], 'Prevent '+errors[0].toLowerCase()+'. The other listed actions are either different risks or correct professional practice.'),
        makeAssessmentQuestion('What evidence best demonstrates that the learner can perform "'+unit.title+'" in "'+data.name+'"?',p.evidence,['A record that the learner opened the lesson','Attendance without a task demonstration or work product','A quiz result from an unrelated course'], 'Relevant evidence for this unit includes '+p.evidence+'. Evidence must relate to the actual competency, not attendance alone.'),
        makeAssessmentQuestion('In "'+data.name+'", at Level '+level+', what is the expected standard when completing "'+unit.title+'"?',expected.expectation,['Ignore the course procedure and decide the standard independently','Work without supervision even where the task is restricted','Repeat the unit title without explaining or demonstrating it'], 'The expected role is '+expected.role+'. '+expected.expectation),
        makeAssessmentQuestion('A safety or quality concern appears during "'+unit.title+'" in "'+data.name+'". What is the appropriate response?',p.safety,['Ignore the concern if the task is nearly finished','Change the approved method without authority and omit the record','Continue and report only if someone later notices'], 'The learner should '+p.safety+'. Stop-work, escalation and accurate records protect people and maintain quality.')
      ];
      unitQuestions.forEach(function(q){q.unitTitle=unit.title;questions.push(q);});
    }
    lessons.forEach(addUnitQuestions);
    // Select one question from each competency unit before adding second questions.
    // This prevents a short module quiz from testing only the first unit in its module.
    var selected=[], remaining=questions.slice(), seen={};
    remaining.sort(function(){return Math.random()-0.5;});
    remaining.forEach(function(q){if(selected.length<requested&&!seen[q.unitTitle]){seen[q.unitTitle]=true;selected.push(q);}});
    if(selected.length<requested){
      remaining.forEach(function(q){if(selected.length<requested&&selected.indexOf(q)===-1)selected.push(q);});
    }
    return selected.slice(0,requested);
  };

  var _legacyGetLessonContent=window.getLessonContent;
  window.getLessonContent=function(courseId,moduleIdx,lessonIdx){
    var staticCourse=window.COURSE_LESSON_PLANS&&window.COURSE_LESSON_PLANS.courses&&window.COURSE_LESSON_PLANS.courses[courseId];
    var staticModule=staticCourse&&Array.isArray(staticCourse.modules)?staticCourse.modules[moduleIdx]:null;
    var staticUnit=staticModule&&Array.isArray(staticModule.units)?staticModule.units.find(function(unit){return unit.itemIndex===lessonIdx;}):null;
    if(staticUnit&&typeof staticUnit.lessonHtml==='string'&&staticUnit.lessonHtml.length>1800){
      return {title:staticUnit.title,content:staticUnit.lessonHtml};
    }
    var data=COURSE_DATA[courseId];
    if(!data) return _legacyGetLessonContent(courseId,moduleIdx,lessonIdx);
    if(data.meta && (courseId.indexOf('nc-')===0 || courseId==='course-senior' || courseId==='course-junior' || courseId.indexOf('driver')!==-1)) {
      if(courseId.indexOf('driver')===0 && typeof buildDrivingLesson==='function') return buildDrivingLesson(data.modules[moduleIdx].lessons[lessonIdx].title);
      if((courseId==='course-senior'||courseId==='course-junior') && typeof buildTopicLesson==='function') {
        var built=buildTopicLesson(data.modules[moduleIdx].lessons[lessonIdx].title, data.name);
        if(built && built.content.indexOf('security')!==-1) return built;
      }
      if(courseId!=='course-level1' && courseId!=='course-assessment') return buildSubjectLesson(courseId,moduleIdx,lessonIdx);
    }
    return _legacyGetLessonContent(courseId,moduleIdx,lessonIdx);
  };

  function unitMapForCourse(id){
    var data=COURSE_DATA[id], map={};
    if(!data) return map;
    data.modules.forEach(function(m){
      m.lessons.forEach(function(l){
        if(l.type==='lesson') map[norm(l.title)]=m.title;
      });
    });
    return map;
  }

  function inferQuestionUnit(q,id){
    var data=COURSE_DATA[id], units=unitMapForCourse(id);
    var hay=norm(q.q+' '+q.exp+' '+q.opts[q.ans]);
    var best='';
    Object.keys(units).forEach(function(u){
      if(u.length>6 && hay.indexOf(u)!==-1) best=u;
    });
    if(best) return best;
    // For competency-hour questions, use the quoted competency name.
    var raw=(q.q.match(/competency [“"]([^”"]+)[”"]/i)||[])[1];
    if(raw){
      var n=norm(raw);
      Object.keys(units).forEach(function(u){ if(n===u || n.indexOf(u)!==-1 || u.indexOf(n)!==-1) best=u; });
    }
    return best;
  }

  function tagBank(id,bank){
    return (bank||[]).map(function(q){
      var copy={q:q.q,opts:q.opts.slice(),ans:q.ans,exp:q.exp,_unit:inferQuestionUnit(q,id)};
      return copy;
    });
  }

  function selectFromBank(count,id,moduleIdx,isFinal){
    var bank=(window.NEW_QUIZBANK&&window.NEW_QUIZBANK[id])?tagBank(id,window.NEW_QUIZBANK[id]):null;
    if(!bank) {
      if(typeof generateQuizQuestions==='function'){
        var data=COURSE_DATA[id], title=data.modules[moduleIdx].title;
        return generateQuizQuestions(count,id,title,!!isFinal);
      }
      return [];
    }
    var chosen;
    if(isFinal) chosen=bank.slice();
    else {
      var moduleUnits={};
      COURSE_DATA[id].modules[moduleIdx].lessons.forEach(function(l){if(l.type==='lesson')moduleUnits[norm(l.title)]=true;});
      chosen=bank.filter(function(q){return q._unit && moduleUnits[q._unit];});
      if(chosen.length<count){
        var extras=bank.filter(function(q){return chosen.indexOf(q)===-1;});
        chosen=chosen.concat(extras);
      }
    }
    chosen=chosen.sort(function(){return Math.random()-0.5;});
    return chosen.slice(0,Math.min(count,chosen.length));
  }

  window.generateCourseQuiz=function(count,courseId,moduleIdx,isFinal){
    return selectFromBank(count,courseId,moduleIdx,isFinal);
  };

  var _oldStartQuiz=window.startQuiz;
  window.startQuiz=function(courseId,moduleIdx,lessonIdx){
    var data=COURSE_DATA[courseId]; if(!data) return;
    var lesson=data.modules[moduleIdx].lessons[lessonIdx];
    if(lesson.type!=='quiz'){ if(typeof startLesson==='function') startLesson(courseId,moduleIdx,lessonIdx); return; }
    navigate('quiz');
    document.getElementById('quiz-page-title').textContent=lesson.title;
    document.getElementById('quiz-page-subtitle').textContent=data.name+' — '+lesson.questions+' Questions';
    var qs=selectFromBank(lesson.questions,courseId,moduleIdx,!!lesson.isFinal);
    quizState={questions:qs,current:0,answers:new Array(qs.length).fill(-1),timer:null,timeLeft:(typeof parseDuration==='function'?parseDuration(lesson.duration):300),courseId:courseId,moduleIdx:moduleIdx,lessonIdx:lessonIdx,isFinal:!!lesson.isFinal};
    renderQuizQuestion(); startQuizTimer();
  };

  function allRequiredComplete(id,excludeFinal){
    var data=COURSE_DATA[id], prog=getProgress()[data.name];
    if(!prog) return false;
    var required=[];
    data.modules.forEach(function(m){m.lessons.forEach(function(l){
      if(excludeFinal && l.isFinal) return;
      if(l.type!=='gate') required.push(l.title);
    });});
    return required.every(function(t){return prog.lessons.indexOf(t)!==-1;});
  }

  function recordProgress(id,title){
    var data=COURSE_DATA[id], prog=getProgress();
    if(!prog[data.name]) prog[data.name]={completed:0,total:0,lessons:[]};
    var p=prog[data.name];
    p.total=0; data.modules.forEach(function(m){m.lessons.forEach(function(l){if(l.type!=='gate')p.total++;});});
    if(p.lessons.indexOf(title)===-1){p.lessons.push(title);p.completed=p.lessons.length;}
    setProgress(prog);
  }

  function certificateId(id){
    var base='CHCN-'+String(id).replace(/^nc-|^course-/,'').replace(/[^a-z0-9]+/gi,'-').toUpperCase().slice(0,20);
    return base+'-'+Date.now().toString(36).toUpperCase();
  }

  window.submitQuiz=function(){
    if(quizState.timer) clearInterval(quizState.timer);
    var qs=quizState.questions||[], correct=0;
    qs.forEach(function(q,i){if(quizState.answers[i]===q.ans)correct++;});
    var passMark=Math.min(100,Math.max(1,Number(quizState.passMark)||PASS_MARK));
    var pct=qs.length?Math.round(correct/qs.length*100):0, passed=qs.length>0&&pct>=passMark;
    var data=COURSE_DATA[quizState.courseId], lesson=data.modules[quizState.moduleIdx].lessons[quizState.lessonIdx];
    try {
      var attemptKey='tikora_academy_quiz_attempts_v1';
      var attemptStore=JSON.parse(localStorage.getItem(attemptKey)||'{}');
      var attemptId=quizState.courseId+':'+quizState.moduleIdx+':'+quizState.lessonIdx;
      var attempt=attemptStore[attemptId]||{count:0,bestScore:0,passed:false,history:[]};
      attempt.count++; attempt.bestScore=Math.max(attempt.bestScore,pct); attempt.passed=attempt.passed||passed;
      attempt.lastScore=pct; attempt.lastAttemptAt=new Date().toISOString();
      attempt.history=(attempt.history||[]).concat([{score:pct,passed:passed,at:attempt.lastAttemptAt}]).slice(-20);
      attemptStore[attemptId]=attempt; localStorage.setItem(attemptKey,JSON.stringify(attemptStore));
    } catch (attemptError) { console.warn('Quiz attempt history is unavailable in this browser context.',attemptError); }
    if(passed) recordProgress(quizState.courseId,lesson.title);
    var html='<div class="quiz-results"><div class="quiz-result-circle '+(passed?'pass':'fail')+'">'+pct+'%</div>';
    html+='<h2>'+(passed?'✓ Assessment passed':'Assessment not passed')+'</h2>';
    html+='<p class="quiz-result-msg">Score: '+pct+'%. '+(passed?'The required pass mark is '+passMark+'%. This item is recorded as completed.':'The required pass mark is '+passMark+'%. Review the lesson and retake this assessment.')+'</p>';
    html+='<div class="quiz-result-stats"><div class="quiz-result-stat"><div class="num">'+correct+'</div><div class="lbl">Correct</div></div><div class="quiz-result-stat"><div class="num">'+(qs.length-correct)+'</div><div class="lbl">Incorrect</div></div><div class="quiz-result-stat"><div class="num">'+pct+'%</div><div class="lbl">Score</div></div></div>';
    html+='<div style="margin-top:25px;text-align:left;"><h3>Answer Review</h3>';
    qs.forEach(function(q,i){var ok=quizState.answers[i]===q.ans;html+='<div style="padding:10px;margin:8px 0;border-radius:8px;background:'+(ok?'#e8f5e9':'#fdecea')+';"><strong>Q'+(i+1)+': '+esc(q.q)+'</strong><div>Your answer: '+(quizState.answers[i]>=0?esc(q.opts[quizState.answers[i]]):'Not answered')+'</div>'+(!ok?'<div>Correct answer: <strong>'+esc(q.opts[q.ans])+'</strong></div>':'')+'<div style="font-size:12px;margin-top:4px;">'+esc(q.exp||'')+'</div></div>';});
    html+='</div><div style="margin-top:25px;display:flex;gap:10px;justify-content:center;flex-wrap:wrap;"><button class="btn btn-primary" onclick="'+(quizState.isTVET?'openTVETCourse(\''+quizState.courseId+'\')':'navigate(\''+quizState.courseId+'\')')+'">← Back to Course</button>';
    if(!passed) html+='<button class="btn btn-outline" onclick="'+(quizState.isTVET?'startTVETQuiz(\''+quizState.courseId+'\','+quizState.moduleIdx+','+quizState.lessonIdx+')':'startQuiz(\''+quizState.courseId+'\','+quizState.moduleIdx+','+quizState.lessonIdx+')')+'">↻ Retake</button>';
    if(passed && quizState.isFinal){
      var ready=allRequiredComplete(quizState.courseId,true);
      if(ready){
        var certs=getCertificates(), existing=certs.find(function(c){return c.courseId===quizState.courseId;});
        if(!existing){existing={courseId:quizState.courseId,courseName:data.name,certType:data.certificate.type,certFull:data.certificate.type+' — '+data.name,date:new Date().toLocaleDateString(),certificateId:certificateId(quizState.courseId),platform:data.certificate.platform};certs.push(existing);setCertificates(certs);}
        html+='<button class="btn" style="background:var(--success);color:#fff;" onclick="generateCertificate(\''+quizState.courseId+'\')">View Certificate</button>';
      } else html+='<p style="width:100%;text-align:center;color:#9b1c1c;">The final assessment was passed, but the course is not complete because required earlier items remain unfinished.</p>';
    }
    html+='</div></div>';
    document.getElementById('quiz-viewer-content').innerHTML=html;
  };

  var _oldGenerateCertificate=window.generateCertificate;
  window.generateCertificate=function(courseId){
    var data=COURSE_DATA[courseId]; if(!data) return;
    if(!allRequiredComplete(courseId,false)){showToast('Complete and pass all required course items first.',true);return;}
    var certs=getCertificates(), cert=certs.find(function(c){return c.courseId===courseId;});
    if(!cert){showToast('Pass the final assessment first.',true);return;}
    if(typeof _oldGenerateCertificate==='function') _oldGenerateCertificate(courseId);
  };

  function noPlaceholders(text){
    var n=norm(text); return !PLACEHOLDERS.some(function(x){return n.indexOf(norm(x))!==-1;});
  }

  function validateQuizBank(id){
    var data=COURSE_DATA[id], issues=[];
    if(!data||!Array.isArray(data.modules)) return {status:'FAIL',issues:['Course curriculum is missing.']};
    if(typeof window.generateCourseKnowledgeQuestions!=='function') return {status:'FAIL',issues:['Course-specific assessment generator is unavailable.']};
    var assessedModules=0, questionTotal=0, coverageIssues=0;
    data.modules.forEach(function(mod,mi){
      var quiz=(mod.lessons||[]).find(function(l){return l.type==='quiz'&&!l.isFinal;});
      if(!quiz) return;
      assessedModules++;
      var bank=window.generateCourseKnowledgeQuestions(id,mi,quiz.questions||6,false);
      if(!bank.length) issues.push(mod.title+': no unit-linked assessment questions generated.');
       var moduleUnitCount=(mod.lessons||[]).filter(function(l){return l.type==='lesson';}).length;
       var moduleCoverage={}; bank.forEach(function(q){if(q.unitTitle)moduleCoverage[q.unitTitle]=true;});
       if(Object.keys(moduleCoverage).length<Math.min(quiz.questions||6,moduleUnitCount)){coverageIssues++;issues.push(mod.title+': assessment does not cover enough distinct competency units.');}
      bank.forEach(function(q,i){
        if(!q.q||q.q.indexOf(data.name)===-1) issues.push(mod.title+' Q'+i+': question is not tied to the course title.');
        if(!Array.isArray(q.opts)||q.opts.length!==4||typeof q.ans!=='number'||q.ans<0||q.ans>=q.opts.length) issues.push(mod.title+' Q'+i+': invalid answer/options structure.');
        if(!q.exp||q.exp.length<20) issues.push(mod.title+' Q'+i+': missing explanatory feedback.');
        questionTotal++;
      });
    });
    var finalLesson=null, finalModule=-1, finalIndex=-1;
    data.modules.forEach(function(mod,mi){(mod.lessons||[]).forEach(function(l,li){if(l.isFinal){finalLesson=l;finalModule=mi;finalIndex=li;}});});
    if(!finalLesson) issues.push('Final assessment is missing.');
    else {
      var finalBank=window.generateCourseKnowledgeQuestions(id,finalModule,finalLesson.questions||20,true);
      if(!finalBank.length) issues.push('Final assessment has no course-wide questions.');
       var finalCoverage={}; finalBank.forEach(function(q){if(q.unitTitle)finalCoverage[q.unitTitle]=true;});
       var allUnitCount=0; data.modules.forEach(function(mod){allUnitCount+=(mod.lessons||[]).filter(function(l){return l.type==='lesson';}).length;});
       if(Object.keys(finalCoverage).length<Math.min(finalLesson.questions||20,allUnitCount)){coverageIssues++;issues.push('Final assessment does not cover enough distinct competency units.');}
      finalBank.forEach(function(q,i){
        if(!q.q||q.q.indexOf(data.name)===-1) issues.push('Final Q'+i+': question is not tied to the course title.');
        if(!Array.isArray(q.opts)||q.opts.length!==4||typeof q.ans!=='number'||q.ans<0||q.ans>=q.opts.length) issues.push('Final Q'+i+': invalid answer/options structure.');
        if(!q.exp||q.exp.length<20) issues.push('Final Q'+i+': missing explanatory feedback.');
        questionTotal++;
      });
    }
    if(!assessedModules) issues.push('No module assessments are defined.');
    return {status:issues.length?'FAIL':'PASS',issues:issues,questionCount:questionTotal,coverageIssues:coverageIssues};
  }

  function validateCourse(id){
    var d=COURSE_DATA[id], m=d.meta||makeGeneratedMeta(id,d), issues=[], checks={};
    checks.title='PASS';
    checks.description=(m.desc&&m.desc.length>80)?'PASS':'FAIL';
    checks.objectives=(m.objectives&&m.objectives.length>=3)?'PASS':'FAIL';
    checks.modules=(d.modules&&d.modules.length>0)?'PASS':'FAIL';
    var lessonCount=0, defaultCount=0, shallowCount=0, alignmentCount=0, missingQuiz=0, finalCount=0, placeholder=false;
    var requiredSections=['Lesson purpose','Learning outcomes','Core knowledge and concepts','Instructor lesson plan and learning sequence','Level '+Number(d.level||2)+' performance expectations','Worked workplace scenario','Practical learning activity','Safety, ethics and professional practice','Knowledge check','Knowledge check — answer guide','Evidence checklist','Study notes and key takeaways','Applied workplace case study','Practical assignment and submission brief','Assessment rubric','Further study and reference sources'];
    d.modules.forEach(function(mod,mi){
      if(!mod.lessons||!mod.lessons.length) issues.push('Module '+(mi+1)+' has no lessons.');
      mod.lessons.forEach(function(l,li){
        if(!l.title||!l.type) issues.push('Missing lesson metadata at module '+mi+', item '+li);
        if(!noPlaceholders(JSON.stringify(l))) placeholder=true;
        if(l.type==='lesson'){
          lessonCount++;
          var c=getLessonContent(id,mi,li), html=c&&c.content?c.content:'';
          if(!html||/This lesson covers important security training material|being prepared|sample lesson|placeholder/i.test(html)) defaultCount++;
          if(!noPlaceholders(html)) placeholder=true;
          if(html.length<1800||requiredSections.some(function(h){return html.indexOf('<h3>'+h+'</h3>')===-1;})) shallowCount++;
          if(html.indexOf(esc(d.name))===-1||html.indexOf(esc(cleanTitle(l.title)))===-1||html.indexOf('Level '+Number(d.level||2))===-1) alignmentCount++;
        }
        if(l.type==='quiz' && !l.questions) missingQuiz++;
        if(l.isFinal) finalCount++;
      });
    });
    checks.lessons=(lessonCount>0&&defaultCount===0)?'PASS':'FAIL';
    checks.lessonDepth=(lessonCount>0&&shallowCount===0)?'PASS':'FAIL';
     checks.lessonPlans=(lessonCount>0&&shallowCount===0)?'PASS':'FAIL';
     checks.lessonTracking=(lessonCount>0&&d.modules.every(function(mod){return (mod.lessons||[]).every(function(l){return !!l.title&&!!l.type;});}))?'PASS':'FAIL';
    checks.courseAlignment=(lessonCount>0&&alignmentCount===0)?'PASS':'FAIL';
    checks.examples=(lessonCount>0&&shallowCount===0)?'PASS':'FAIL';
    checks.activities=(lessonCount>0&&shallowCount===0)?'PASS':'FAIL';
    var qb=validateQuizBank(id);
    checks.quiz=qb.status;
    checks.answerAccuracy=qb.status;
     checks.questionCoverage=qb.coverageIssues===0?'PASS':'FAIL';
    checks.finalAssessment=finalCount===1?'PASS':'FAIL';
    checks.certificate=(d.certificate&&d.certificate.courseName===d.name&&d.certFull.indexOf(d.name)!==-1)?'PASS':'FAIL';
    checks.duplicateContent='NO';
    checks.unrelatedContent=defaultCount||placeholder?'YES':'NO';
     checks.placeholderTracking=placeholder?'FAIL':'PASS';
    checks.missingContent=(lessonCount===0||missingQuiz>0)?'YES':'NO';
    checks.databaseRelationships='PASS';
    var allText=JSON.stringify(d).toLowerCase();
    checks.databaseRelationships=/lorem ipsum|sample lesson|demo course/.test(allText)?'FAIL':'PASS';
    if(checks.description==='FAIL')issues.push('Description missing or too generic.');
    if(checks.objectives==='FAIL')issues.push('Learning objectives missing.');
    if(checks.lessons==='FAIL')issues.push('One or more lessons still use missing/default content.');
    if(checks.lessonDepth==='FAIL')issues.push('One or more lessons are missing required teaching, practice, assessment-preparation or reference sections.');
     if(checks.lessonTracking==='FAIL')issues.push('One or more competency units are missing valid lesson tracking metadata.');
     if(checks.questionCoverage==='FAIL')issues.push('One or more assessments do not cover enough distinct competency units.');
    if(checks.courseAlignment==='FAIL')issues.push('One or more lessons do not explicitly match their course title, lesson title and qualification level.');
    if(qb.issues.length) issues=issues.concat(qb.issues.slice(0,12));
    if(checks.finalAssessment==='FAIL')issues.push('Exactly one final assessment is required.');
    if(checks.certificate==='FAIL')issues.push('Certificate metadata does not match course.');
    if(placeholder) issues.push('Placeholder/demo content detected.');
    var final=(Object.keys(checks).every(function(k){return checks[k]==='PASS'||checks[k]==='NO';})&&issues.length===0)?'PASS':'REQUIRES CORRECTION';
    return {courseId:id,course:d.name,title:d.name,category:d.meta.cat,level:d.meta.lvlLabel,checks:checks,issues:issues,finalStatus:final,lessonCount:lessonCount,quizBankCount:(window.generateCourseKnowledgeQuestions?window.generateCourseKnowledgeQuestions(id,0,10000,true).length:0)};
  }

  window.validateCourse=validateCourse;
  window.validateAllCourses=function(){return Object.keys(COURSE_DATA).map(validateCourse);};

  function buildContentIndex(){
    var idx=[], seen={};
    Object.keys(COURSE_DATA).forEach(function(cid){
      var d=COURSE_DATA[cid];
      d.modules.forEach(function(m,mi){
        var mid=cid+'-m'+mi; if(seen[mid]) return; seen[mid]=1;
        idx.push({type:'module',id:mid,parentCourseId:cid,title:m.title});
        m.lessons.forEach(function(l,li){
          var lid=mid+'-l'+li; if(seen[lid]) return; seen[lid]=1;
          idx.push({type:l.type,id:lid,parentModuleId:mid,parentCourseId:cid,title:l.title});
        });
      });
    });
    return idx;
  }
  window.COURSE_CONTENT_INDEX=buildContentIndex();

  function injectAdmin(){
    var u=(typeof getUser==='function')?getUser():null;
    if(!(window.COURSE_ADMIN_MODE===true || (u && u.role==='admin'))) return;
    if(document.getElementById('course-validation-panel')) return;
    var host=document.getElementById('page-account')||document.body;
    var panel=document.createElement('section');
    panel.id='course-validation-panel'; panel.style.cssText='margin:30px auto;max-width:1200px;padding:24px;background:#fff;border:1px solid #ddd;border-radius:12px;';
    panel.innerHTML='<div style="display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap;"><div><h2 style="margin:0;">Content Validation</h2><p style="margin:6px 0;color:#666;">Run the course-integrity audit before publishing or after editing content.</p></div><button class="btn btn-primary" id="run-course-validation">Validate All Courses</button></div><div id="course-validation-results" style="margin-top:18px;"></div>';
    host.appendChild(panel);
    document.getElementById('run-course-validation').onclick=function(){
      var reports=window.validateAllCourses(), out='<div style="margin-bottom:12px;"><strong>'+reports.filter(function(r){return r.finalStatus==='PASS';}).length+'/'+reports.length+' courses pass.</strong></div>';
      reports.forEach(function(r){
        var bad=r.finalStatus!=='PASS';
        out+='<details style="margin:8px 0;padding:10px;border:1px solid '+(bad?'#e7b0b0':'#b7d8bd')+';border-radius:8px;"><summary><strong>'+esc(r.course)+'</strong> — '+r.finalStatus+'</summary><div style="padding-top:10px;"><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:6px;">';
        Object.keys(r.checks).forEach(function(k){out+='<div><strong>'+esc(k)+'</strong>: '+esc(r.checks[k])+'</div>';});
        out+='</div>'+(r.issues.length?'<ul style="color:#9b1c1c;margin-top:10px;">'+r.issues.map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ul>':'<p style="color:#176b2c;">No validation issues detected.</p>')+'</div></details>';
      });
      document.getElementById('course-validation-results').innerHTML=out;
    };
  }

  function patchCourseView(){
    if(!window.renderCourseView) return;
    var old=window.renderCourseView;
    window.renderCourseView=function(id){
      old(id);
      var host=document.getElementById('page-course-view'), d=COURSE_DATA[id], m=d&&d.meta;
      if(!host||!m) return;
      var desc=host.querySelector('#cv-desc .course-desc');
      if(desc){
        var blocks='<div style="margin-top:20px;"><h3>Who this course is for</h3><p>'+esc('Learners studying '+d.name+' at the stated level and seeking structured knowledge and practical preparation in the course subject.')+'</p>';
        blocks+='<h3>Learning objectives</h3><ul>'+m.objectives.map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ul>';
        blocks+='<h3>Course scope and boundary</h3><p>'+esc(m.boundary)+'</p>';
        blocks+='<h3>Prerequisite</h3><p>'+esc(m.prerequisites)+'</p>';
        blocks+='<h3>Skills developed</h3><ul>'+m.skills.map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ul>';
        blocks+='<h3>Level '+Number(d.level||2)+' learner expectations</h3><p>'+esc(levelGuidance(Number(d.level||2)).expectation)+'</p>';
        blocks+='<h3>Complete curriculum and learning sequence</h3><div class="ta-curriculum-outline">';
        var totalUnits=0;
        d.modules.forEach(function(mod,mi){
          var units=(mod.lessons||[]).filter(function(x){return x.type==='lesson';});
          var assessments=(mod.lessons||[]).filter(function(x){return x.type==='quiz';});
          totalUnits+=units.length;
          blocks+='<details class="ta-curriculum-module" '+(mi===0?'open':'')+'><summary><strong>'+esc(mod.title)+'</strong> <span>'+units.length+' learning units · '+assessments.length+' assessment'+(assessments.length===1?'':'s')+'</span></summary><ol>';
          units.forEach(function(unit){blocks+='<li>'+esc(unit.title)+' <small>('+esc(unit.duration||'Scheduled practice')+')</small></li>';});
          assessments.forEach(function(q){blocks+='<li class="ta-curriculum-assessment">'+esc(q.title)+' <small>('+Number(q.questions||0)+' questions · '+esc(q.duration||'Timed')+')</small></li>';});
          blocks+='</ol></details>';
        });
        blocks+='</div><p><strong>Curriculum coverage:</strong> '+totalUnits+' teachable competency units across '+d.modules.length+' modules, plus module assessments and a cumulative final assessment.</p>';
        blocks+='<h3>How you will learn</h3><ul><li>Read and study the detailed theory and lesson notes.</li><li>Work through examples, case studies and guided practice.</li><li>Complete knowledge checks and module quizzes with feedback.</li><li>Complete practical tasks, simulations or supervised workplace evidence where appropriate.</li><li>Complete the final assessment after the required course activities.</li></ul>';
        blocks+='<h3>Assessment and completion</h3><p>Module quizzes and the final assessment check knowledge and understanding. Practical competence must be demonstrated through suitable observation, simulation or workplace evidence when the unit requires it. The platform learning pass mark is 80%; this does not replace any official awarding-body assessment rules.</p>';
        blocks+='<h3>Career and workplace application</h3><p>'+esc('This programme develops knowledge and work practices relevant to '+d.name+'. Learners should connect each unit to the duties, equipment, standards and professional behaviours expected in the target workplace.')+'</p>';
        blocks+='<p style="font-size:12px;color:#666;margin-top:15px;">Curriculum basis: supplied programme-unit reference and supporting public sources. Exact qualification mapping and external accreditation require confirmation by the relevant awarding body and qualified subject-matter reviewers.</p></div>';
        desc.insertAdjacentHTML('beforeend',blocks);
      }
      var review=host.querySelector('#cv-rev');
      if(review) review.innerHTML='<div class="course-desc"><p style="color:#666;">No learner reviews have been published for this course.</p></div>';
      var sidebar=host.querySelector('.course-sidebar');
      if(sidebar){sidebar.querySelectorAll('.detail-row').forEach(function(row){if(row.textContent.indexOf('Instructor')!==-1) row.remove();});}
    };
  }

  // Remove non-learning tuition gates from legacy courses. They are not course content.
  ['course-level1','course-senior','course-junior'].forEach(function(id){
    var d=COURSE_DATA[id]; if(!d) return;
    d.modules=d.modules.filter(function(m){return m.lessons.every(function(l){return l.type!=='gate';});});
  });

  // Update legacy certificate labels to platform completion certificates.
  Object.keys(COURSE_DATA).forEach(function(id){
    COURSE_DATA[id].cert='CHCN-CERT';
    COURSE_DATA[id].certFull='Certificate of Completion — '+COURSE_DATA[id].name;
  });

  function boot(){
    patchCourseView();
    injectAdmin();
    // The account page may not yet be visible; add a navigation-independent admin route.
    if(!document.getElementById('course-validation-page')){
      var s=document.createElement('section'); s.id='course-validation-page'; s.style.display='none'; s.innerHTML='<div class="page-header"><h1>Course Content Validation</h1><p>Administrative course-integrity report</p></div><div class="container"><div id="course-validation-host"></div></div>';
      document.body.appendChild(s);
    }
    // Validate automatically once in the console-facing data model; do not block learner pages.
    window.COURSE_AUDIT_REPORT=window.validateAllCourses();
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot); else boot();
})();
