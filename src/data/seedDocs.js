/* Seeded documents for the GridPilot AI demo workspace.
 *
 * Entity profile this library is built for: a mid-size utility registered
 * with NERC as both a Transmission Operator (TOP) and a Balancing
 * Authority (BA) — so the compliance-facing library includes standards
 * applicable to both functions (PRC-005, CIP-007, CIP-011, TOP-001,
 * BAL-001), not just protection-engineering material.
 *
 * NERC/PRC/CIP/TOP/BAL passages below are original paraphrases grounded in
 * the real, publicly-published NERC Reliability Standards (nerc.com) —
 * real requirement numbers, real maintenance intervals, real program
 * obligations — not verbatim reproductions of NERC's copyrighted standard
 * text. Vendor/operational documents (relay setting sheet, switching
 * procedures, checklists) are realistic fictional examples in the style
 * of real utility engineering documents, not sourced from any actual
 * vendor manual.
 *
 * roles = which role views may see the doc. CIP/BAL docs are
 * compliance-only; TOP-001 is relevant to both compliance and protection
 * since it governs real-time operating authority.
 */

export const SEED_DOCS = [
  {
    id: "prc005", sourceId: "PRC-005-6", title: "Protection System Maintenance Program",
    category: "NERC Standard", roles: ["protection", "compliance"],
    entityScope: "Transmission Owner / Generator Owner / Distribution Provider",
    effectiveDate: "Effective Jan 1, 2019 (last revised)",
    summary: "Establishes maintenance program requirements and maximum intervals for Protection Systems, Automatic Reclosing, and Sudden Pressure Relaying.",
    passages: [
      { ref: "R1, p.4", title: "Requirement R1 — establish a maintenance program",
        text: "Each Transmission Owner, Generator Owner, Distribution Provider, and UFLS-only Distribution Provider shall establish a documented Protection System Maintenance Program (PSMP) covering every Protection System, Automatic Reclosing, and Sudden Pressure Relaying component identified in the standard's applicability section. For each component type, the program must specify whether it is maintained on a time-based, performance-based, or combined basis, and must include all batteries associated with the station dc supply." },
      { ref: "Table 1-1, p.10", title: "Microprocessor relay intervals",
        text: "For time-based maintenance, an unmonitored microprocessor protective relay has a maximum maintenance interval of 6 calendar years. A microprocessor relay that meets the monitoring attributes defined in Table 1-1 (self-diagnostics, alarm reporting for power supply, settings, and Protection System communication) qualifies for an extended maximum interval of 12 calendar years." },
      { ref: "Table 1-1, p.10", title: "Electromechanical and solid-state relay intervals",
        text: "Electromechanical and unmonitored solid-state protective relays are limited to a maximum maintenance interval of 6 calendar years, the same ceiling as unmonitored microprocessor relays. There is no extended interval available for these component types under Table 1-1 because they lack the continuous self-monitoring microprocessor relays can provide." },
      { ref: "Table 1-4, p.13", title: "Station dc supply (batteries) intervals",
        text: "Station dc supply components — the batteries and chargers that power protective relays and trip coils — are maintained on intervals set by Table 1-4, keyed to battery type (vented lead-acid, valve-regulated lead-acid, nickel-cadmium, or unconditionally maintenance-free) and monitoring level. Entities must inspect and capacity-test each battery type in accordance with the applicable row of Table 1-4 and document the results as PSMP evidence." },
      { ref: "R2, p.5", title: "Requirement R2 — performance-based intervals",
        text: "An entity that elects a performance-based maintenance approach instead of fixed time-based intervals must follow the sampling and evaluation procedure in Attachment A to establish and justify its intervals from a statistically representative population of components, and must revert a component population to time-based intervals if the performance-based population no longer meets the required evidence threshold." },
      { ref: "R3, p.5", title: "Requirement R3 — time-based maintenance activities",
        text: "For every component maintained on a time-based basis, the entity must perform the minimum maintenance activities listed in the applicable Table 1 row within the maximum allowed interval for that component type, and must retain records sufficient to demonstrate the activity was completed inside the required window — a lapsed interval with no completed activity is a documented instance of non-compliance." },
      { ref: "Section 4.2, p.6", title: "Applicability — which components are in scope",
        text: "The standard applies to Protection Systems that trip the interrupting device(s) directly, associated with the Bulk Electric System, including but not limited to relays, communications systems necessary for correct operation of protective functions, voltage and current sensing devices, station dc supply, and control circuitry from the protective relay through the trip coil(s) of the interrupting device." },
    ],
  },
  {
    id: "sel411", sourceId: "SET-411L-TR12", title: "Line Relay Setting Sheet — Transmission Line 12 / Bus 3",
    category: "Relay Settings", roles: ["protection"],
    entityScope: "Protection Engineering — Substation TR-12",
    summary: "Applied settings for the primary microprocessor line relay protecting Transmission Line 12 between Bus 3 and the adjacent terminal.",
    passages: [
      { ref: "General, p.1", title: "Application summary",
        text: "This relay serves as primary protection for Transmission Line 12, a 230 kV circuit between Bus 3 and the Ridgeline terminal, roughly 41 line-miles. It provides line current differential as the primary scheme with stepped-distance and directional overcurrent as backup, and is set to coordinate with the remote-end relay over a dedicated fiber channel." },
      { ref: "Line 12 / Bus 3, p.2", title: "Line differential and CT data",
        text: "Line current differential (87L) is enabled with a restraint slope of 30 percent and a minimum pickup of 0.30 per unit on a 2000:5 CT ratio at both terminals. Communications use direct fiber with a channel round-trip time under 5 milliseconds, alarmed if round-trip delay exceeds 10 milliseconds. Charging current compensation is enabled given the line's length." },
      { ref: "Zone settings, p.2", title: "Distance element reach",
        text: "Zone 1 mho reach is set to 80 percent of line impedance with instantaneous tripping and no intentional time delay. Zone 2 reach is 120 percent of line impedance with a 0.30 second coordination delay to allow the remote breaker to clear first. Zone 3 is reverse-looking and provides time-delayed backup for the adjacent bus, set for 0.75 second delay." },
      { ref: "Overcurrent backup, p.3", title: "Directional overcurrent backup elements",
        text: "Phase and ground directional overcurrent elements are enabled as a backup to distance and differential protection, set above maximum expected load current with a definite-time delay coordinated to clear after Zone 2 but before upstream transmission-level backup. Ground overcurrent pickup accounts for the system's grounding configuration at this bus." },
      { ref: "Logic and alarms, p.4", title: "Trip logic and supervisory alarms",
        text: "Trip output requires either an internal protection element pickup or a valid transfer trip receive, subject to loss-of-potential and loss-of-channel supervision that blocks distance elements when a fuse-fail condition is detected. Relay self-test alarms (power supply, settings checksum, IRIG-B loss) report to the station RTU for continuous monitoring, which is what qualifies this relay for the extended 12-year PRC-005-6 maintenance interval." },
    ],
  },
  {
    id: "blackstart", sourceId: "OP-BS-014", title: "Black-Start Restoration Switching Procedure",
    category: "Operating Procedure", roles: ["field", "protection"],
    entityScope: "System Restoration — Control Center and Field Crews",
    summary: "Step-by-step sequence for energizing the cranking path and restoring load after a full or partial system blackout.",
    passages: [
      { ref: "Prerequisites, p.1", title: "Before starting",
        text: "Confirm the designated black-start unit is available and fueled, all switching orders for the restoration path are pre-approved, and the system operator has formally authorized restoration to begin. Establish and confirm clear radio or phone contact between the generating plant, the substations along the cranking path, and the control center before any switching begins." },
      { ref: "Step sequence, p.2", title: "Cranking path energization",
        text: "Energize the cranking path from the black-start unit toward the target generating station before picking up any load. Each breaker along the path is closed only after the previous section's voltage and phase rotation are confirmed correct. Do not parallel with any other source until synchronizing quantities have been verified at the point of interconnection." },
      { ref: "Step sequence, p.3", title: "Synchronizing and initial load pickup",
        text: "Verify the generator is synchronized to the restored bus, confirming voltage, frequency, and phase angle are within the synchronizing relay's window before closing the synchronizing breaker. Once paralleled, pick up load in small, pre-planned blocks — typically no more than 10 percent of the black-start unit's rated capacity per step — to avoid tripping the unit on overload or underfrequency." },
      { ref: "Monitoring, p.4", title: "Frequency and voltage monitoring during restoration",
        text: "Throughout restoration, continuously monitor system frequency and voltage at the control center and hold each load block for a stabilization period before proceeding to the next. If frequency deviates outside the pre-defined restoration band, halt load pickup and allow governor response to recover before continuing; do not add additional load blocks during an active deviation." },
      { ref: "Communications, p.5", title: "Communication and logging requirements",
        text: "Every switching step is read back and confirmed between the field crew and the control center operator before execution, and logged with timestamp, device, and action on the master restoration log. This log becomes the primary post-event record used for the after-action review and for any NERC reportable-event documentation." },
    ],
  },
  {
    id: "cip011", sourceId: "CIP-011-3", title: "Information Protection (BCSI)",
    category: "NERC CIP", roles: ["compliance"],
    entityScope: "All Responsible Entity registrations holding BCSI",
    effectiveDate: "Effective Jan 1, 2024",
    summary: "Requires a documented program to identify and protect BES Cyber System Information in storage, transit, and use, including at disposal.",
    passages: [
      { ref: "R1, p.4", title: "Requirement R1 — information protection program",
        text: "Each Responsible Entity must implement one or more documented information protection program(s) for BES Cyber System Information (BCSI) covering the applicable systems identified in CIP-011-3 Table R1. The program must collectively address every applicable requirement part in that table, including how BCSI is identified and how it is protected in storage, in transit, and in use." },
      { ref: "R1 Part 1.1, p.4", title: "Part 1.1 — identifying BCSI",
        text: "The entity must have a method to identify information that qualifies as BCSI — information about the BES Cyber System that could be used to gain unauthorized access or pose a security threat, such as network topology diagrams, security configurations, or cyber asset inventories tied to BES Cyber Systems." },
      { ref: "R1 Part 1.2, p.4", title: "Part 1.2 — protecting and handling BCSI",
        text: "The entity must apply electronic and/or physical methods to protect and securely handle BCSI to mitigate the risk of compromising confidentiality, whether the information is held on entity-owned systems or in a third-party or cloud-hosted environment, consistent with the entity's designated CIP Senior Manager-approved protection program." },
      { ref: "R2, p.5", title: "Requirement R2 — reuse and disposal",
        text: "Prior to the release for reuse or the disposal of applicable Cyber Assets or storage media that contain or once contained BCSI, the entity must take action to prevent the unauthorized retrieval of that information — through data destruction, sanitization, encryption key destruction, or physical destruction of the media — and must retain evidence of the action taken." },
      { ref: "Evidence and audit, p.6", title: "Evidence expected during a compliance audit",
        text: "Auditors typically expect the program document itself, plus supporting evidence such as access logs, encryption configuration exports, media sanitization or destruction certificates, and change records showing the protection program was actually followed for the audit period — not only that the policy exists on paper." },
    ],
  },
  {
    id: "xfmr", sourceId: "CHK-XFMR-07", title: "Power Transformer Energization Checklist",
    category: "Checklist", roles: ["field", "protection"],
    entityScope: "Substation Commissioning and Return-to-Service",
    summary: "Pre- and post-energization checks for large power transformers, including protection and cooling verification.",
    passages: [
      { ref: "Pre-energization, p.1", title: "Protection and control checks before energizing",
        text: "Verify the sudden pressure relay is in service and not blocked or bypassed, confirm differential and overcurrent protection settings match the approved setting sheet, and check that all trip and alarm contacts are wired and tested. Confirm the load tap changer is on the correct position for the expected voltage before energization." },
      { ref: "Pre-energization, p.1", title: "Cooling and oil system checks",
        text: "Confirm cooling fans and pumps are available and their control logic is set to automatic, verify oil level is within the normal range on the sight gauge at the current ambient temperature, and check that no active oil, gas, or moisture alarms are present on the monitoring system before proceeding." },
      { ref: "Energization, p.2", title: "Energization and inrush expectations",
        text: "Account for magnetizing inrush current on energization, which can be several times the transformer's rated current and may briefly depress bus voltage; this is expected and protection settings are coordinated to ride through normal inrush without misoperating. If a relay does trip on the first energization attempt, do not immediately re-close without reviewing the event record." },
      { ref: "Post-energization, p.3", title: "Immediate post-energization checks",
        text: "Confirm no relay targets or alarms are present, verify oil temperature and pressure readings are stable and trending normally, and check that the load tap changer responds correctly to a manual raise/lower command before releasing the transformer to automatic voltage control." },
      { ref: "Post-energization, p.3", title: "Extended monitoring before normal service",
        text: "Monitor dissolved-gas and load current trends for the first 24 hours after energization before considering the unit fully in normal service, and file the energization record — including relay targets checked, oil readings, and any anomalies — with the substation commissioning package." },
    ],
  },
  {
    id: "switchorder", sourceId: "FORM-SO-3", title: "Substation Switching Order Template",
    category: "Form", roles: ["field"],
    entityScope: "Field Switching Operations",
    summary: "Standard format and verification requirements for writing and executing a substation switching order.",
    passages: [
      { ref: "Format, p.1", title: "Switching step format",
        text: "Each switching step lists the specific device by its station and equipment number, the action to be taken (open, close, apply/remove ground, apply/remove tag), and the required verification before the step is marked complete. Steps are numbered sequentially and executed strictly in order unless the order explicitly allows parallel steps." },
      { ref: "Isolation, p.1", title: "Isolation and hold tags",
        text: "Isolation points must be opened and visually or electrically verified open before any hold tag is applied, and protective grounds are applied only after isolation and an absence-of-voltage test at the work location. Every hold tag references the switching order number and the name of the person who applied it." },
      { ref: "Verification, p.2", title: "Independent verification",
        text: "Every step is independently checked by a second qualified person who did not perform the switching action — a documented two-person verification — before the next step in the order proceeds. For remotely-operated devices, verification uses SCADA status indication cross-checked against the expected state." },
      { ref: "Closing the order, p.2", title: "Closing out the switching order",
        text: "The order is not considered closed until all hold tags applied under it have been removed and formally accounted for, all grounds have been removed and verified, and the issuing operator has confirmed the equipment configuration matches the as-left one-line diagram. An incomplete order must remain open and logged as active until every step is reconciled." },
    ],
  },
  {
    id: "cip007", sourceId: "CIP-007-6", title: "Cyber Security — System Security Management",
    category: "NERC CIP", roles: ["compliance"],
    entityScope: "BES Cyber Systems and associated Electronic Access Control Systems",
    effectiveDate: "Effective Jul 1, 2016",
    summary: "Requires port/service hardening, patch management, malware prevention, security event monitoring, and access control on applicable BES Cyber Systems.",
    passages: [
      { ref: "R1, p.5", title: "Requirement R1 — ports and services",
        text: "The entity must determine and document the logical network accessible ports and services necessary for normal and emergency operation of each applicable Cyber Asset, and must disable or otherwise prevent access to all other ports and services that are not needed, to reduce the system's attack surface." },
      { ref: "R2, p.7", title: "Requirement R2 — security patch management",
        text: "The entity must establish, document, and implement a security patch management process for tracking, evaluating, and installing applicable cyber security patches for all applicable Cyber Assets, on a defined cadence, including a documented evaluation of each patch's applicability within 35 calendar days of its release." },
      { ref: "R3, p.9", title: "Requirement R3 — malicious code prevention",
        text: "The entity must deploy method(s) to deter, detect, or prevent malicious code on applicable Cyber Assets, and must have a process to mitigate the threat of detected malicious code — this may include antivirus/anti-malware tooling, application allow-listing, or other technically appropriate compensating controls where traditional antivirus is not feasible." },
      { ref: "R4, p.11", title: "Requirement R4 — security event monitoring",
        text: "The entity must log security events that could indicate a compromise or an attempt to compromise applicable Cyber Assets, generate alerts for detected malicious activity where technically feasible, and review a summary or sampling of logged events at least every 15 calendar days to identify undetected cyber security incidents." },
      { ref: "R5, p.13", title: "Requirement R5 — system access control",
        text: "The entity must enforce authentication for interactive user access, enforce password complexity or an equivalent technical control, limit the number of unsuccessful authentication attempts or generate an alert after a threshold is reached, and change default or generic account passwords prior to putting an applicable Cyber Asset into service." },
      { ref: "Evidence and audit, p.14", title: "Common audit evidence gaps",
        text: "The most common audit findings on CIP-007-6 involve incomplete port/service justification documentation for newly commissioned assets, and patch evaluations that were performed late or not documented within the 35-day window — both are process gaps rather than technical control failures, and are the fastest items for a compliance analyst to check first." },
    ],
  },
  {
    id: "grounds", sourceId: "OP-GND-05", title: "Personal Protective Grounds Procedure",
    category: "Operating Procedure", roles: ["field", "protection"],
    entityScope: "Field Switching and Maintenance Crews",
    summary: "Required sequence and sizing rules for applying and removing personal protective grounds during de-energized work.",
    passages: [
      { ref: "Testing, p.1", title: "Testing before grounding",
        text: "Test the conductor for absence of voltage using a rated voltage detector immediately before applying protective grounds, at the specific location where the grounds will be attached — a test performed earlier in the switching sequence or at a different location does not satisfy this requirement." },
      { ref: "Application, p.2", title: "Applying protective grounds",
        text: "Apply the ground-end connection first, then the line-end connection, always using an approved hot stick rather than direct hand contact. Protective grounds must be sized for the available fault current at the work location, using the entity's published fault-current tables for that substation or line section." },
      { ref: "Placement, p.2", title: "Equipotential zone placement",
        text: "Grounds are applied on both sides of the work zone to create an equipotential area that protects personnel even if the line is inadvertently re-energized. On longer line sections, additional intermediate grounds may be required per the entity's minimum approach and grounding distance tables." },
      { ref: "Removal, p.3", title: "Removing protective grounds",
        text: "Grounds are removed in the reverse order of application — line-end connection first, then ground-end — using the same hot stick technique. Removal is the final step before a line or bus can be returned to service, and must be verified complete and logged before any closing switching step proceeds." },
    ],
  },
  {
    id: "top001", sourceId: "TOP-001-5", title: "Transmission Operations",
    category: "NERC Standard", roles: ["protection", "compliance"],
    entityScope: "Transmission Operator (TOP) / Balancing Authority (BA)",
    effectiveDate: "Effective Oct 1, 2020",
    summary: "Establishes the real-time operating authority and reliability obligations of Transmission Operators and Balancing Authorities.",
    passages: [
      { ref: "R1, p.6", title: "Requirement R1 — TOP reliability authority",
        text: "Each Transmission Operator shall act to maintain the reliability of its Transmission Operator Area, either through its own actions or by issuing Operating Instructions to entities within its area — this is the core real-time authority the standard grants and requires the TOP to exercise when reliability is threatened." },
      { ref: "R2, p.6", title: "Requirement R2 — BA reliability authority",
        text: "Each Balancing Authority shall act to maintain the reliability of its Balancing Authority Area through its own actions or by issuing Operating Instructions, mirroring the TOP's obligation under R1 but scoped to balancing (generation/load/interchange) reliability rather than transmission topology." },
      { ref: "Operating processes, p.9", title: "Operating processes, procedures, and plans",
        text: "The Transmission Operator must have documented Operating Processes, Operating Procedures, or Operating Plans covering both current-day and next-day reliability analysis of its area, including how it identifies and prepares for anticipated System Operating Limit or Interconnection Reliability Operating Limit exceedances before they occur." },
      { ref: "Situational awareness, p.11", title: "Real-time monitoring and situational awareness",
        text: "The TOP must monitor Facility loading and voltage in real time using data with a maximum age appropriate to its operating environment, and must maintain the tools and staffing needed to recognize actual or expected System Operating Limit exceedances promptly enough to take corrective action." },
      { ref: "Operating Instructions, p.13", title: "Issuing and complying with Operating Instructions",
        text: "An Operating Instruction issued under this standard must be communicated clearly, using three-part communication where required, and the receiving entity is obligated to comply unless doing so would violate safety, equipment, regulatory, or statutory requirements — in which case the receiving entity must promptly inform the issuer it cannot comply and why." },
    ],
  },
  {
    id: "bal001", sourceId: "BAL-001-2", title: "Real Power Balancing Control Performance",
    category: "NERC Standard", roles: ["compliance"],
    entityScope: "Balancing Authority (BA)",
    effectiveDate: "Effective Jul 1, 2016",
    summary: "Sets the frequency- and ACE-based performance obligations a Balancing Authority must meet in real time.",
    passages: [
      { ref: "R1, p.4", title: "Requirement R1 — CPS1 performance",
        text: "Each Balancing Authority, or its Reserve Sharing Group, must maintain a rolling 12-month Control Performance Standard 1 (CPS1) score that meets or exceeds the bound published for its Interconnection, measuring how closely the BA's Area Control Error tracks frequency deviation over time rather than on any single instant." },
      { ref: "R2, p.5", title: "Requirement R2 — Balancing Authority ACE Limit (BAAL)",
        text: "Each Balancing Authority shall operate such that its clock-minute average of Reporting ACE does not exceed its Balancing Authority ACE Limit (BAAL) for more than 30 consecutive clock-minutes, calculated per Attachment 2 for the Interconnection in which it operates. BAAL replaced the older CPS2 measure with a dynamic, frequency-referenced limit." },
      { ref: "BAAL derivation, p.7", title: "How BAAL is derived",
        text: "BAAL values are unique to each Balancing Authority and Interconnection, derived from the Interconnection's Frequency Trigger Limit (FTL) so that the limit tightens automatically as Interconnection frequency deviates further from scheduled — meaning a BA's allowable ACE excursion shrinks precisely when system-wide frequency conditions are already stressed." },
      { ref: "Reporting, p.9", title: "Reporting and evidence",
        text: "Compliance is demonstrated through Reliability Coordinator or Interconnection-level performance reporting rather than self-generated logs alone; a compliance analyst preparing for an audit should reconcile the entity's internal ACE archive against the Reliability Coordinator's published performance summary for the audit period before submitting evidence." },
    ],
  },
];

export function visibleDocs(docs, role) {
  return docs.filter((d) => d.roles.includes(role));
}
