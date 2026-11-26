import {
  AiDraftParticipantPreview,
  AppNotification,
  CalendarEvent,
  CalendarFilterMode,
  CreateEventInput,
  DirectoryCatalog,
  MeetingPriority,
  Participant,
  TeamGroup,
  UserResponseStatus,
} from '../domain/models';
import { addDaysIso, formatIsoDate, getMondayOfDate } from '../utils/dateUtils';
import { ICalendarService } from './ICalendarService';

const CURRENT_USER: Participant = {
  id: 'u-me',
  name: 'Riccardo Verdi',
  email: 'riccardo.verdi@azienda.it',
  role: 'Engineering & Delivery Manager',
  department: 'Tech & Delivery',
  seniority: 'LEAD',
  skills: ['TECH', 'STRATEGY', 'OPERATIONS'],
  freeSlotsSummary: 'Lun pm, Mer 11-13, Ven pm',
};

const PARTICIPANTS: Participant[] = [
  CURRENT_USER,
  {
    id: 'u-ceo',
    name: 'Elena Ferretti (CEO)',
    email: 'elena.ferretti@azienda.it',
    role: 'Chief Executive Officer',
    department: 'Executive Board',
    seniority: 'EXECUTIVE',
    skills: ['STRATEGY', 'FINANCE', 'SALES'],
    isKeyStakeholder: true,
    freeSlotsSummary: 'Slot limitati',
  },
  {
    id: 'u-client',
    name: 'Marco Bellini (Cliente FinBank)',
    email: 'm.bellini@finbank.com',
    role: 'VP Digital Transformation',
    department: 'External Client',
    seniority: 'EXECUTIVE',
    skills: ['FINANCE', 'STRATEGY'],
    isKeyStakeholder: true,
    freeSlotsSummary: 'Solo mattina',
  },
  {
    id: 'u-fin-sr',
    name: 'Chiara Galli',
    email: 'chiara.galli@azienda.it',
    role: 'Senior Financial Controller',
    department: 'Finance',
    seniority: 'SENIOR',
    skills: ['FINANCE', 'LEGAL'],
    freeSlotsSummary: 'Libera Mar 14-17, Gio 10-12',
  },
  {
    id: 'u-tech-sr',
    name: 'Davide Conti',
    email: 'davide.conti@azienda.it',
    role: 'Senior Backend Architect',
    department: 'Tech & Delivery',
    seniority: 'SENIOR',
    skills: ['TECH', 'OPERATIONS'],
    freeSlotsSummary: 'Libero Lun-Ven mattina',
  },
  {
    id: 'u-tech-mid',
    name: 'Sara Lombardo',
    email: 'sara.lombardo@azienda.it',
    role: 'Full-Stack Developer',
    department: 'Tech & Delivery',
    seniority: 'MID',
    skills: ['TECH'],
    freeSlotsSummary: 'Libera Mar, Mer pomeriggio',
  },
  {
    id: 'u-tech-jr',
    name: 'Luca Moretti',
    email: 'luca.moretti@azienda.it',
    role: 'Junior Cloud Engineer',
    department: 'Tech & Delivery',
    seniority: 'JUNIOR',
    skills: ['TECH', 'OPERATIONS'],
    freeSlotsSummary: 'Ampia disponibilità Lun-Ven',
  },
  {
    id: 'u-legal-sr',
    name: 'Avv. Giulia Neri',
    email: 'giulia.neri@azienda.it',
    role: 'Legal & Compliance Lead',
    department: 'Legal',
    seniority: 'LEAD',
    skills: ['LEGAL', 'FINANCE'],
    freeSlotsSummary: 'Libera Mer e Ven mattina',
  },
  {
    id: 'u-sales-lead',
    name: 'Matteo Rinaldi',
    email: 'matteo.rinaldi@azienda.it',
    role: 'Key Account Director',
    department: 'Sales',
    seniority: 'LEAD',
    skills: ['SALES', 'STRATEGY'],
    isKeyStakeholder: true,
    freeSlotsSummary: 'Libero Gio pomeriggio',
  },
];

const GROUPS: TeamGroup[] = [
  {
    id: 'grp-tech',
    name: 'Team Tech & Delivery (4 membri)',
    department: 'Tech & Delivery',
    memberIds: ['u-me', 'u-tech-sr', 'u-tech-mid', 'u-tech-jr'],
  },
  {
    id: 'grp-finance-legal',
    name: 'Team Finance & Legal (2 membri)',
    department: 'Finance',
    memberIds: ['u-fin-sr', 'u-legal-sr'],
  },
  {
    id: 'grp-exec',
    name: 'Steering Committee (3 membri)',
    department: 'Executive Board',
    memberIds: ['u-ceo', 'u-sales-lead', 'u-me'],
  },
];

function findUser(id: string): Participant {
  return PARTICIPANTS.find((p) => p.id === id) ?? CURRENT_USER;
}

function buildInitialSeed(): {
  events: CalendarEvent[];
  notifications: AppNotification[];
} {
  const baseMonday = formatIsoDate(getMondayOfDate(new Date()));
  const mon = baseMonday;
  const tue = addDaysIso(baseMonday, 1);
  const wed = addDaysIso(baseMonday, 2);
  const thu = addDaysIso(baseMonday, 3);
  const fri = addDaysIso(baseMonday, 4);

  const events: CalendarEvent[] = [
    {
      id: 'evt-1',
      title: 'Steering Q4 FinBank – Go/No-Go Release',
      description:
        'Revisione milestone critiche di commessa con CEO e referente cliente FinBank. Decisione finale sul rilascio in produzione.',
      startIso: `${mon}T09:30:00`,
      endIso: `${mon}T11:00:00`,
      meetingType: 'EXTERNAL',
      domain: 'STRATEGY',
      location: {
        mode: 'ONLINE',
        onlineMeetingUrl: 'https://teams.microsoft.com/l/meetup-join/finbank-steering',
      },
      recurrence: 'MONTHLY',
      organizer: findUser('u-ceo'),
      participants: [
        findUser('u-ceo'),
        findUser('u-client'),
        CURRENT_USER,
        findUser('u-sales-lead'),
      ],
      invitedGroupIds: ['grp-exec'],
      userStatus: 'APPROVED',
      isRejectedByAi: false,
      aiEvaluation: {
        utilityScore: 95,
        priority: 'CRITICAL',
        recommendedAction: 'ATTEND',
        shortReason:
          'Sei stato selezionato: presenza di CEO e Cliente critico FinBank; sei l’unico referente Tech con autonomia decisionale.',
        drivers: {
          stakeholderFactor: 'Alta: presenti CEO (Elena Ferretti) e VP Cliente FinBank.',
          teamRedundancy: 'Zero ridondanza: nessun altro membro Tech & Delivery invitato.',
          skillAndAutonomy:
            'Richiesta seniority Lead per approvare il piano di rilascio in autonomia.',
          availabilityCheck: 'Nessun conflitto rilevato lunedì 09:30-11:00.',
        },
      },
    },
    {
      id: 'evt-2',
      title: 'Allineamento settimanale stato task microservizi',
      description:
        'Giro di tavolo operativo sullo stato dei ticket sprint già tracciati su board.',
      startIso: `${mon}T14:30:00`,
      endIso: `${mon}T15:30:00`,
      meetingType: 'INTERNAL',
      domain: 'TECH',
      location: {
        mode: 'ONLINE',
        onlineMeetingUrl: 'https://teams.microsoft.com/l/meetup-join/weekly-sync-dev',
      },
      recurrence: 'WEEKLY',
      organizer: findUser('u-tech-sr'),
      participants: [
        findUser('u-tech-sr'),
        findUser('u-tech-mid'),
        findUser('u-tech-jr'),
        CURRENT_USER,
      ],
      invitedGroupIds: ['grp-tech'],
      userStatus: 'DECLINED',
      isRejectedByAi: true,
      aiEvaluation: {
        utilityScore: 18,
        priority: 'LOW',
        recommendedAction: 'AUTO_DECLINE',
        shortReason:
          'Rifiutato dall’AI: forte ridondanza del team (3 colleghi del tuo stesso reparto già presenti) e nessuna decisione strategica.',
        drivers: {
          stakeholderFactor: 'Bassa: riunione interna operativa senza top management.',
          teamRedundancy:
            'Elevata: 4 membri su 4 del reparto Tech & Delivery invitati contemporaneamente.',
          skillAndAutonomy:
            'Davide Conti (Senior Architect) copre già tutte le decisioni tecniche.',
          availabilityCheck: 'Libera 1h di focus time per attività ad alto impatto.',
        },
        autoDeclineDraft: {
          subject: 'Re: Allineamento settimanale stato task microservizi – Richiesta verbale',
          politeBody:
            'Ciao Davide, grazie per l’invito! Visto che il team Tech è già ampiamente rappresentato per le decisioni operative, lascio a voi il tavolo per non appesantire la riunione. Potreste gentilmente inviarmi il verbale sintetico e gli eventuali action item a fine call? Grazie!',
          requestMinutes: true,
        },
      },
    },
    {
      id: 'evt-3',
      title: 'Riconciliazione Budget & SAL Commessa Q4',
      description:
        'Verifica puntuale voci di costo, margini finanziari e stato avanzamento lavori.',
      startIso: `${tue}T14:00:00`,
      endIso: `${tue}T15:30:00`,
      meetingType: 'INTERNAL',
      domain: 'FINANCE',
      location: {
        mode: 'ONLINE',
        onlineMeetingUrl: 'https://teams.microsoft.com/l/meetup-join/finance-sal-q4',
      },
      recurrence: 'NONE',
      organizer: findUser('u-sales-lead'),
      participants: [findUser('u-sales-lead'), CURRENT_USER, findUser('u-legal-sr')],
      invitedGroupIds: [],
      userStatus: 'PENDING',
      isRejectedByAi: false,
      aiEvaluation: {
        utilityScore: 36,
        priority: 'MEDIUM',
        recommendedAction: 'DELEGATE',
        shortReason:
          'Delega consigliata: l’ordine del giorno è prettamente Finance; Chiara Galli ha skill specifiche e slot libero.',
        drivers: {
          stakeholderFactor: 'Media: organizzata da Key Account Director.',
          teamRedundancy: 'Nessun membro Finance operativo ancora incluso.',
          skillAndAutonomy:
            'Ambito FINANCE: Chiara Galli (Senior Financial Controller) ha competenza diretta e piena autonomia.',
          availabilityCheck: 'Chiara Galli risulta libera Martedì 14:00-17:00.',
        },
        delegationSuggestion: {
          candidate: findUser('u-fin-sr'),
          reason:
            'Competenza specifica Finance + Seniority Senior sufficiente per approvare il SAL in autonomia + Slot libero verificato.',
          hasFreeSlot: true,
        },
      },
    },
    {
      id: 'evt-4',
      title: 'Demo interna nuovi template CI/CD Cloud',
      description:
        'Presentazione informativa delle nuove pipeline standard per ambienti di test.',
      startIso: `${wed}T10:00:00`,
      endIso: `${wed}T11:00:00`,
      meetingType: 'INTERNAL',
      domain: 'TECH',
      location: {
        mode: 'ONLINE',
        onlineMeetingUrl: 'https://teams.microsoft.com/l/meetup-join/cicd-demo',
      },
      recurrence: 'NONE',
      organizer: findUser('u-tech-mid'),
      participants: [findUser('u-tech-mid'), CURRENT_USER],
      invitedGroupIds: [],
      userStatus: 'PENDING',
      isRejectedByAi: false,
      aiEvaluation: {
        utilityScore: 40,
        priority: 'LOW',
        recommendedAction: 'DELEGATE',
        shortReason:
          'Ottima opportunità di crescita Junior: riunione a bassa criticità ideale per delegare Luca Moretti.',
        drivers: {
          stakeholderFactor: 'Bassa: sessione dimostrativa interna.',
          teamRedundancy: 'Bassa, ma non richiede presidio manageriale.',
          skillAndAutonomy: 'Tema Cloud/CI-CD in linea con il percorso tecnico di Luca Moretti.',
          availabilityCheck: 'Luca Moretti ha il calendario libero mercoledì mattina.',
          growthOpportunity:
            'Alta opportunità formativa per profilo JUNIOR (Luca Moretti) in contesto sicuro.',
        },
        delegationSuggestion: {
          candidate: findUser('u-tech-jr'),
          reason:
            'Opportunità di crescita Junior su tematiche Cloud CI/CD con calendario completamente libero.',
          hasFreeSlot: true,
          isJuniorGrowthOpportunity: true,
        },
      },
    },
    {
      id: 'evt-5',
      title: 'Revisione Clausole SLA & Penali RetailCorp',
      description:
        'Valutazione congiunta Legal & Delivery sulle penali contrattuali per tempi di risposta.',
      startIso: `${wed}T15:00:00`,
      endIso: `${wed}T16:30:00`,
      meetingType: 'EXTERNAL',
      domain: 'LEGAL',
      location: {
        mode: 'IN_PERSON',
        addressOrRoom: 'Sede Centrale – Sala Consiglio Piano 4',
      },
      recurrence: 'NONE',
      organizer: findUser('u-legal-sr'),
      participants: [findUser('u-legal-sr'), CURRENT_USER, findUser('u-sales-lead')],
      invitedGroupIds: [],
      userStatus: 'TENTATIVE',
      userOverrideNote: 'Vorrei verificare prima i numeri SLA con Davide.',
      isRejectedByAi: false,
      aiEvaluation: {
        utilityScore: 68,
        priority: 'HIGH',
        recommendedAction: 'ATTEND',
        shortReason:
          'Partecipazione consigliata (ma hai impostato Tentative): servono conferme sui livelli di servizio Delivery.',
        drivers: {
          stakeholderFactor: 'Medio-Alta: contratto cliente esterno RetailCorp.',
          teamRedundancy: 'Nessun altro responsabile Delivery presente.',
          skillAndAutonomy:
            'Legal copre il testo normativo, ma serve la tua validazione sugli SLA tecnici.',
          availabilityCheck: 'Slot libero mercoledì pomeriggio.',
        },
      },
    },
    {
      id: 'evt-6',
      title: 'Workshop Architettura Sede Centrale',
      description: 'Sessione in presenza sul piano infrastrutturale 2027.',
      startIso: `${thu}T09:30:00`,
      endIso: `${thu}T11:00:00`,
      meetingType: 'INTERNAL',
      domain: 'TECH',
      location: {
        mode: 'IN_PERSON',
        addressOrRoom: 'Milano Centro – Piazza Duomo (Sala A)',
      },
      recurrence: 'NONE',
      organizer: findUser('u-ceo'),
      participants: [findUser('u-ceo'), CURRENT_USER, findUser('u-tech-sr')],
      invitedGroupIds: [],
      userStatus: 'APPROVED',
      isRejectedByAi: false,
      aiEvaluation: {
        utilityScore: 88,
        priority: 'HIGH',
        recommendedAction: 'ATTEND',
        shortReason: 'Selezionato: workshop strategico con CEO su roadmap 2027.',
        drivers: {
          stakeholderFactor: 'Alta: organizzata dalla CEO.',
          teamRedundancy: 'Presenza bilanciata (Lead + Architect).',
          skillAndAutonomy: 'Decisioni di budget e capacità team.',
          availabilityCheck: 'Slot confermato.',
        },
      },
    },
    {
      id: 'evt-7',
      title: 'Allineamento Fornitore Hardware Polo Logistico',
      description:
        'Incontro con fornitore esterno subito dopo il workshop in centro.',
      startIso: `${thu}T11:15:00`,
      endIso: `${thu}T12:30:00`,
      meetingType: 'EXTERNAL',
      domain: 'OPERATIONS',
      location: {
        mode: 'IN_PERSON',
        addressOrRoom: 'Polo Tecnologico Assago (distanza 18 km)',
      },
      recurrence: 'NONE',
      organizer: findUser('u-sales-lead'),
      participants: [findUser('u-sales-lead'), CURRENT_USER],
      invitedGroupIds: [],
      userStatus: 'PENDING',
      isRejectedByAi: false,
      aiEvaluation: {
        utilityScore: 74,
        priority: 'HIGH',
        recommendedAction: 'RESCHEDULE',
        shortReason:
          'Attenzione spostamento: sede a 18 km dal meeting precedente (solo 15 min di margine). L’AI propone posticipo alle 14:30 o conversione Online.',
        drivers: {
          stakeholderFactor: 'Media: fornitore esterno strategico.',
          teamRedundancy: 'Nessun altro referente Operations/Tech invitato.',
          skillAndAutonomy: 'Richiesta approvazione specifiche ambienti.',
          availabilityCheck:
            'Conflitto logistico: impossibile raggiungere Assago da Duomo in 15 minuti.',
        },
        travelWarning: {
          message:
            'Luoghi in presenza distanti (18 km tra Piazza Duomo e Assago). Suggerito spostamento alle 14:30 con link Online di backup.',
          distanceKm: 18,
          suggestedMode: 'ONLINE',
          suggestedNewStartIso: `${thu}T14:30:00`,
          suggestedNewEndIso: `${thu}T15:45:00`,
        },
      },
    },
    {
      id: 'evt-8',
      title: 'Newsletter & Branding Sync Interno',
      description: 'Aggiornamento mensile sui colori delle newsletter interne.',
      startIso: `${fri}T11:00:00`,
      endIso: `${fri}T12:00:00`,
      meetingType: 'INTERNAL',
      domain: 'HR',
      location: {
        mode: 'ONLINE',
        onlineMeetingUrl: 'https://teams.microsoft.com/l/meetup-join/hr-newsletter',
      },
      recurrence: 'MONTHLY',
      organizer: findUser('u-sales-lead'),
      participants: [findUser('u-sales-lead'), CURRENT_USER, findUser('u-tech-mid')],
      invitedGroupIds: [],
      userStatus: 'DECLINED',
      isRejectedByAi: true,
      aiEvaluation: {
        utilityScore: 12,
        priority: 'LOW',
        recommendedAction: 'AUTO_DECLINE',
        shortReason:
          'Rifiutato dall’AI: argomento fuori dal tuo ambito primario (HR/Branding) e nessun impatto sulle tue commesse.',
        drivers: {
          stakeholderFactor: 'Bassa per il tuo ruolo.',
          teamRedundancy: 'Non pertinente al reparto Tech & Delivery.',
          skillAndAutonomy: 'Zero allineamento tra skill Tech/Strategy e ordine del giorno.',
          availabilityCheck: 'Protezione slot focus del venerdì mattina.',
        },
        autoDeclineDraft: {
          subject: 'Re: Newsletter & Branding Sync Interno – Richiesta note finali',
          politeBody:
            'Ciao! Grazie per avermi incluso. Non essendo direttamente coinvolto sulle scelte grafiche della newsletter, declino l’invito per lasciarvi procedere spediti. Se emergono novità rilevanti per il team Tech, condividetemi pure il verbale!',
          requestMinutes: true,
        },
      },
    },
  ];

  const notifications: AppNotification[] = [
    {
      id: 'notif-1',
      eventId: 'evt-3',
      eventTitle: 'Riconciliazione Budget & SAL Commessa Q4',
      eventStartIso: `${tue}T14:00:00`,
      createdAtIso: new Date().toISOString(),
      read: false,
      recommendedAction: 'DELEGATE',
      utilityScore: 36,
      aiActionSummary: 'Delega suggerita a Chiara Galli (Senior Finance)',
      aiReason: 'Tema Finance specifico; Chiara ha autonomia decisionale e slot libero.',
    },
    {
      id: 'notif-2',
      eventId: 'evt-2',
      eventTitle: 'Allineamento settimanale stato task microservizi',
      eventStartIso: `${mon}T14:30:00`,
      createdAtIso: new Date().toISOString(),
      read: false,
      recommendedAction: 'AUTO_DECLINE',
      utilityScore: 18,
      aiActionSummary: 'Declinato automaticamente dall’AI (Score 18/100)',
      aiReason: '3 membri del tuo stesso reparto sono già presenti. Pronta email richiesta verbale.',
    },
    {
      id: 'notif-3',
      eventId: 'evt-7',
      eventTitle: 'Allineamento Fornitore Hardware Polo Logistico',
      eventStartIso: `${thu}T11:15:00`,
      createdAtIso: new Date().toISOString(),
      read: false,
      recommendedAction: 'RESCHEDULE',
      utilityScore: 74,
      aiActionSummary: 'Rilevati luoghi distanti (18 km) – Spostamento proposto',
      aiReason: 'Solo 15 min dopo il meeting in Piazza Duomo. Proposto spostamento alle 14:30.',
    },
    {
      id: 'notif-4',
      eventId: 'evt-4',
      eventTitle: 'Demo interna nuovi template CI/CD Cloud',
      eventStartIso: `${wed}T10:00:00`,
      createdAtIso: new Date().toISOString(),
      read: true,
      recommendedAction: 'DELEGATE',
      utilityScore: 40,
      aiActionSummary: 'Opportunità crescita Junior: Luca Moretti',
      aiReason: 'Riunione a bassa criticità ideale per far crescere un profilo Junior.',
    },
  ];

  return { events, notifications };
}

export class MockCalendarService implements ICalendarService {
  private events: CalendarEvent[];
  private notifications: AppNotification[];
  private simulationRound = 0;

  constructor() {
    const seed = buildInitialSeed();
    this.events = seed.events;
    this.notifications = seed.notifications;
  }

  async getCurrentUser(): Promise<Participant> {
    return CURRENT_USER;
  }

  async getWorkWeekEvents(
    mondayIsoDate: string,
    filter: CalendarFilterMode
  ): Promise<CalendarEvent[]> {
    const fridayEndIso = `${addDaysIso(mondayIsoDate, 4)}T23:59:59`;
    const mondayStartIso = `${mondayIsoDate}T00:00:00`;

    return this.events
      .filter((evt) => evt.startIso >= mondayStartIso && evt.startIso <= fridayEndIso)
      .filter((evt) => {
        if (filter === 'INCLUDE_AI_REJECTED') {
          return true;
        }
        return !evt.isRejectedByAi && evt.userStatus !== 'DECLINED';
      })
      .sort((a, b) => a.startIso.localeCompare(b.startIso));
  }

  async getDirectory(): Promise<DirectoryCatalog> {
    return {
      participants: PARTICIPANTS,
      groups: GROUPS,
    };
  }

  async previewParticipantsOptimization(
    input: Pick<
      CreateEventInput,
      'title' | 'domain' | 'meetingType' | 'participantIds' | 'groupIds'
    >
  ): Promise<AiDraftParticipantPreview> {
    const expandedIds = new Set<string>(input.participantIds);
    for (const groupId of input.groupIds) {
      const grp = GROUPS.find((g) => g.id === groupId);
      grp?.memberIds.forEach((id) => expandedIds.add(id));
    }

    const allSelected = Array.from(expandedIds).map(findUser);
    const deptCount = new Map<string, number>();
    const keptParticipants: { participant: Participant; reason: string }[] = [];
    const removedParticipants: { participant: Participant; reason: string }[] = [];

    // Ordiniamo dando precedenza a key stakeholder e skill allineate all'ambito
    const sorted = [...allSelected].sort((a, b) => {
      const scoreA =
        (a.isKeyStakeholder ? 4 : 0) + (a.skills.includes(input.domain) ? 2 : 0);
      const scoreB =
        (b.isKeyStakeholder ? 4 : 0) + (b.skills.includes(input.domain) ? 2 : 0);
      return scoreB - scoreA;
    });

    for (const person of sorted) {
      const currentDeptCount = deptCount.get(person.department) ?? 0;
      const hasDomainSkill = person.skills.includes(input.domain);

      if (person.isKeyStakeholder) {
        keptParticipants.push({
          participant: person,
          reason: 'Stakeholder chiave / ruolo decisionale',
        });
        deptCount.set(person.department, currentDeptCount + 1);
      } else if (currentDeptCount >= 2) {
        removedParticipants.push({
          participant: person,
          reason: `Ridondanza reparto (${person.department} già coperto da ${currentDeptCount} referenti)`,
        });
      } else if (!hasDomainSkill && allSelected.length > 2 && person.id !== CURRENT_USER.id) {
        removedParticipants.push({
          participant: person,
          reason: `Skill non allineate all'ambito ${input.domain}`,
        });
      } else {
        keptParticipants.push({
          participant: person,
          reason: hasDomainSkill
            ? `Competenza diretta in ${input.domain} (${person.seniority})`
            : 'Referente operativo richiesto',
        });
        deptCount.set(person.department, currentDeptCount + 1);
      }
    }

    const hasVip = keptParticipants.some((k) => k.participant.isKeyStakeholder);
    let score = 55;
    if (hasVip) score += 28;
    if (input.meetingType === 'EXTERNAL') score += 12;
    if (removedParticipants.length > 0) score += 4; // meeting snellito!
    score = Math.min(98, score);

    const estimatedPriority: MeetingPriority =
      score >= 85 ? 'CRITICAL' : score >= 70 ? 'HIGH' : score >= 45 ? 'MEDIUM' : 'LOW';

    const aiSummaryNote =
      removedParticipants.length > 0
        ? `L'AI suggerisce di snellire l'invito rimuovendo ${removedParticipants.length} partecipante/i ridondante/i o fuori ambito.`
        : `Lista partecipanti ottimale: nessuna ridondanza rilevata per l'ambito ${input.domain}.`;

    return {
      keptParticipants,
      removedParticipants,
      estimatedPriority,
      estimatedUtilityScore: score,
      aiSummaryNote,
    };
  }

  async createEvent(input: CreateEventInput): Promise<CalendarEvent> {
    const preview = await this.previewParticipantsOptimization(input);

    const generatedUrl =
      input.locationMode === 'ONLINE'
        ? input.onlineMeetingUrl?.trim() ||
          `https://teams.microsoft.com/l/meetup-join/u2-${Date.now().toString(36)}`
        : undefined;

    const finalParticipants =
      preview.keptParticipants.length > 0
        ? preview.keptParticipants.map((k) => k.participant)
        : [CURRENT_USER];

    const newEvent: CalendarEvent = {
      id: `evt-${Date.now()}`,
      title: input.title.trim() || 'Nuova Riunione',
      description: input.description.trim(),
      startIso: `${input.date}T${input.startTime}:00`,
      endIso: `${input.date}T${input.endTime}:00`,
      meetingType: input.meetingType,
      domain: input.domain,
      location: {
        mode: input.locationMode,
        addressOrRoom:
          input.locationMode === 'IN_PERSON'
            ? input.addressOrRoom?.trim() || 'Sala Riunioni Sede'
            : undefined,
        onlineMeetingUrl: generatedUrl,
      },
      recurrence: input.recurrence,
      organizer: CURRENT_USER,
      participants: finalParticipants,
      removedByAiParticipants: preview.removedParticipants,
      invitedGroupIds: input.groupIds,
      userStatus: 'APPROVED',
      isRejectedByAi: false,
      aiEvaluation: {
        utilityScore: preview.estimatedUtilityScore,
        priority: preview.estimatedPriority,
        recommendedAction: 'ATTEND',
        shortReason: `Evento creato da te. Priorità assegnata dall'AI: ${preview.estimatedPriority} (${preview.estimatedUtilityScore}/100). ${preview.aiSummaryNote}`,
        drivers: {
          stakeholderFactor: finalParticipants.some((p) => p.isKeyStakeholder)
            ? 'Presenti stakeholder chiave nella lista invitati.'
            : 'Riunione operativa senza top management.',
          teamRedundancy:
            preview.removedParticipants.length > 0
              ? `Rimossi automaticamente ${preview.removedParticipants.length} invitati ridondanti.`
              : 'Team bilanciato senza sovrapposizioni di reparto.',
          skillAndAutonomy: `Partecipanti filtrati per ambito ${input.domain}.`,
          availabilityCheck: 'Slot verificato al momento della creazione.',
        },
      },
    };

    this.events = [...this.events, newEvent];

    this.notifications = [
      {
        id: `notif-${Date.now()}`,
        eventId: newEvent.id,
        eventTitle: newEvent.title,
        eventStartIso: newEvent.startIso,
        createdAtIso: new Date().toISOString(),
        read: false,
        recommendedAction: 'ATTEND',
        utilityScore: newEvent.aiEvaluation.utilityScore,
        aiActionSummary: `Creato con priorità AI ${newEvent.aiEvaluation.priority}`,
        aiReason: preview.aiSummaryNote,
      },
      ...this.notifications,
    ];

    return newEvent;
  }

  async respondToEvent(
    eventId: string,
    status: UserResponseStatus,
    note?: string
  ): Promise<CalendarEvent> {
    let updatedEvent: CalendarEvent | undefined;
    this.events = this.events.map((evt) => {
      if (evt.id !== eventId) return evt;
      updatedEvent = {
        ...evt,
        userStatus: status,
        userOverrideNote: note ?? evt.userOverrideNote,
        // Se l'utente approva o mette tentative su un evento rifiutato dall'AI, non è più nascosto come scartato
        isRejectedByAi: status === 'DECLINED' ? evt.isRejectedByAi : false,
      };
      return updatedEvent;
    });
    if (!updatedEvent) throw new Error('Evento non trovato');
    return updatedEvent;
  }

  async delegateEvent(
    eventId: string,
    delegateParticipantId: string
  ): Promise<CalendarEvent> {
    const delegate = findUser(delegateParticipantId);
    let updatedEvent: CalendarEvent | undefined;
    this.events = this.events.map((evt) => {
      if (evt.id !== eventId) return evt;
      const alreadyInList = evt.participants.some((p) => p.id === delegate.id);
      updatedEvent = {
        ...evt,
        userStatus: 'DELEGATED',
        delegatedTo: delegate,
        isRejectedByAi: false,
        participants: alreadyInList ? evt.participants : [...evt.participants, delegate],
      };
      return updatedEvent;
    });
    if (!updatedEvent) throw new Error('Evento non trovato');
    return updatedEvent;
  }

  async sendAutoDeclineEmail(
    eventId: string,
    customBody?: string,
    requestMinutes = true
  ): Promise<CalendarEvent> {
    let updatedEvent: CalendarEvent | undefined;
    this.events = this.events.map((evt) => {
      if (evt.id !== eventId) return evt;
      const existingDraft = evt.aiEvaluation.autoDeclineDraft;
      updatedEvent = {
        ...evt,
        userStatus: 'DECLINED',
        isRejectedByAi: true,
        aiEvaluation: {
          ...evt.aiEvaluation,
          autoDeclineDraft: {
            subject: existingDraft?.subject ?? `Re: ${evt.title} – Richiesta verbale`,
            politeBody:
              customBody ??
              existingDraft?.politeBody ??
              'Grazie per l’invito; non potendo partecipare, vi chiedo gentilmente la condivisione del verbale.',
            requestMinutes,
            sentAtIso: new Date().toISOString(),
          },
        },
      };
      return updatedEvent;
    });
    if (!updatedEvent) throw new Error('Evento non trovato');
    return updatedEvent;
  }

  async applyTravelOptimization(eventId: string): Promise<CalendarEvent> {
    let updatedEvent: CalendarEvent | undefined;
    this.events = this.events.map((evt) => {
      if (evt.id !== eventId) return evt;
      const travel = evt.aiEvaluation.travelWarning;
      updatedEvent = {
        ...evt,
        startIso: travel?.suggestedNewStartIso ?? evt.startIso,
        endIso: travel?.suggestedNewEndIso ?? evt.endIso,
        location:
          travel?.suggestedMode === 'ONLINE'
            ? {
                mode: 'ONLINE',
                onlineMeetingUrl: `https://teams.microsoft.com/l/meetup-join/rescheduled-${evt.id}`,
                addressOrRoom: evt.location.addressOrRoom,
              }
            : evt.location,
        userStatus: 'APPROVED',
        aiEvaluation: {
          ...evt.aiEvaluation,
          recommendedAction: 'ATTEND',
          shortReason:
            'Ottimizzazione applicata: riunione spostata alle 14:30 con link Teams abilitato per azzerare il rischio trasferta.',
          travelWarning: undefined,
        },
      };
      return updatedEvent;
    });
    if (!updatedEvent) throw new Error('Evento non trovato');
    return updatedEvent;
  }

  async getNotifications(): Promise<AppNotification[]> {
    return [...this.notifications];
  }

  async markNotificationRead(notificationId: string): Promise<void> {
    this.notifications = this.notifications.map((n) =>
      n.id === notificationId ? { ...n, read: true } : n
    );
  }

  async markAllNotificationsRead(): Promise<void> {
    this.notifications = this.notifications.map((n) => ({ ...n, read: true }));
  }

  async rescheduleEvent(
    eventId: string,
    date: string,
    startTime: string,
    endTime: string
  ): Promise<CalendarEvent> {
    let updatedEvent: CalendarEvent | undefined;
    this.events = this.events.map((evt) => {
      if (evt.id !== eventId) return evt;
      if (evt.organizer.id !== CURRENT_USER.id) {
        throw new Error('Puoi spostare solo le riunioni create da te');
      }
      updatedEvent = {
        ...evt,
        startIso: `${date}T${startTime}:00`,
        endIso: `${date}T${endTime}:00`,
      };
      return updatedEvent;
    });
    if (!updatedEvent) throw new Error('Evento non trovato');
    return updatedEvent;
  }

  async simulateIncomingThirdPartyInvites(
    mondayIsoDate: string
  ): Promise<{ accepted: CalendarEvent[]; rejected: CalendarEvent[] }> {
    const round = this.simulationRound++;
    const dayOffsetAccepted = round % 5; // Lun -> Ven
    const dayOffsetRejected = (round + 1) % 5;

    const acceptedTemplates = [
      {
        title: 'Task Force Produzione Gateway Pagamenti',
        description:
          'Analisi incidente critico su gateway bancario e decisione su rollback/hotfix.',
        startHour: '16:30',
        endHour: '17:30',
        meetingType: 'INTERNAL' as const,
        domain: 'TECH' as const,
        organizer: findUser('u-tech-sr'),
        participants: [findUser('u-tech-sr'), CURRENT_USER, findUser('u-ceo')],
        location: {
          mode: 'ONLINE' as const,
          onlineMeetingUrl: 'https://teams.microsoft.com/l/meetup-join/task-force-gateway',
        },
        score: 93,
        priority: 'CRITICAL' as const,
        reason:
          'Accettata dall’AI: incidente critico con CEO presente e nessuna ridondanza di ruolo Lead.',
      },
      {
        title: 'Negoziazione Contratto Enterprise Acme Corp',
        description:
          'Chiusura accordo tecnico-commerciale con il cliente Acme per la fase 2.',
        startHour: '12:00',
        endHour: '13:00',
        meetingType: 'EXTERNAL' as const,
        domain: 'SALES' as const,
        organizer: findUser('u-sales-lead'),
        participants: [findUser('u-sales-lead'), findUser('u-client'), CURRENT_USER],
        location: {
          mode: 'IN_PERSON' as const,
          addressOrRoom: 'Sede Centrale – Sala Riunioni 2',
        },
        score: 86,
        priority: 'HIGH' as const,
        reason:
          'Accettata dall’AI: cliente esterno strategico e richiesta validazione Delivery in prima persona.',
      },
      {
        title: 'Review Trimestrale Sicurezza & Compliance',
        description:
          'Allineamento obbligatorio su audit sicurezza infrastrutturale.',
        startHour: '08:30',
        endHour: '09:30',
        meetingType: 'INTERNAL' as const,
        domain: 'LEGAL' as const,
        organizer: findUser('u-legal-sr'),
        participants: [findUser('u-legal-sr'), CURRENT_USER],
        location: {
          mode: 'ONLINE' as const,
          onlineMeetingUrl: 'https://teams.microsoft.com/l/meetup-join/security-audit',
        },
        score: 79,
        priority: 'HIGH' as const,
        reason:
          'Accettata dall’AI: unico referente Tech invitato per approvazione requisiti compliance.',
      },
    ];

    const rejectedTemplates = [
      {
        title: 'Allineamento CSS & UI Kit Interno',
        description:
          'Confronto operativo tra sviluppatori frontend su spaziatura bottoni e icone.',
        startHour: '15:30',
        endHour: '16:30',
        meetingType: 'INTERNAL' as const,
        domain: 'TECH' as const,
        organizer: findUser('u-tech-mid'),
        participants: [
          findUser('u-tech-mid'),
          findUser('u-tech-jr'),
          findUser('u-tech-sr'),
          CURRENT_USER,
        ],
        location: {
          mode: 'ONLINE' as const,
          onlineMeetingUrl: 'https://teams.microsoft.com/l/meetup-join/css-uikit',
        },
        score: 21,
        priority: 'LOW' as const,
        reason:
          'Rifiutata dall’AI: forte ridondanza del team Tech (3 colleghi già presenti) e tema operativo di dettaglio.',
      },
      {
        title: 'Presentazione Nuove Convenzioni Welfare',
        description: 'Sessione informativa aperta sui benefit aziendali 2027.',
        startHour: '17:00',
        endHour: '18:00',
        meetingType: 'INTERNAL' as const,
        domain: 'HR' as const,
        organizer: findUser('u-sales-lead'),
        participants: [findUser('u-sales-lead'), CURRENT_USER, findUser('u-fin-sr')],
        location: {
          mode: 'ONLINE' as const,
          onlineMeetingUrl: 'https://teams.microsoft.com/l/meetup-join/welfare-sync',
        },
        score: 14,
        priority: 'LOW' as const,
        reason:
          'Rifiutata dall’AI: ambito HR puramente informativo e fuori dalle tue priorità operative.',
      },
      {
        title: 'Triage Bug Minori Ambiente Staging',
        description: 'Verifica ticket cosmetici su ambiente di test interno.',
        startHour: '13:30',
        endHour: '14:15',
        meetingType: 'INTERNAL' as const,
        domain: 'TECH' as const,
        organizer: findUser('u-tech-jr'),
        participants: [findUser('u-tech-jr'), findUser('u-tech-sr'), CURRENT_USER],
        location: {
          mode: 'ONLINE' as const,
          onlineMeetingUrl: 'https://teams.microsoft.com/l/meetup-join/staging-triage',
        },
        score: 19,
        priority: 'LOW' as const,
        reason:
          'Rifiutata dall’AI: Davide Conti (Senior) presidia già il tavolo tecnico; non serve un Lead.',
      },
    ];

    const accTpl = acceptedTemplates[round % acceptedTemplates.length];
    const rejTpl = rejectedTemplates[round % rejectedTemplates.length];

    const accDate = addDaysIso(mondayIsoDate, dayOffsetAccepted);
    const rejDate = addDaysIso(mondayIsoDate, dayOffsetRejected);

    const acceptedEvent: CalendarEvent = {
      id: `evt-ext-acc-${Date.now()}-${round}`,
      title: accTpl.title,
      description: accTpl.description,
      startIso: `${accDate}T${accTpl.startHour}:00`,
      endIso: `${accDate}T${accTpl.endHour}:00`,
      meetingType: accTpl.meetingType,
      domain: accTpl.domain,
      location: accTpl.location,
      recurrence: 'NONE',
      organizer: accTpl.organizer,
      participants: accTpl.participants,
      invitedGroupIds: [],
      userStatus: 'APPROVED',
      isRejectedByAi: false,
      aiEvaluation: {
        utilityScore: accTpl.score,
        priority: accTpl.priority,
        recommendedAction: 'ATTEND',
        shortReason: accTpl.reason,
        drivers: {
          stakeholderFactor: accTpl.participants.some((p) => p.isKeyStakeholder)
            ? 'Presenti stakeholder chiave.'
            : 'Organizzata da referente di team.',
          teamRedundancy: 'Nessuna ridondanza sul tuo ruolo.',
          skillAndAutonomy: `Competenze allineate all'ambito ${accTpl.domain}.`,
          availabilityCheck: 'Slot disponibile.',
        },
      },
    };

    const rejectedEvent: CalendarEvent = {
      id: `evt-ext-rej-${Date.now()}-${round}`,
      title: rejTpl.title,
      description: rejTpl.description,
      startIso: `${rejDate}T${rejTpl.startHour}:00`,
      endIso: `${rejDate}T${rejTpl.endHour}:00`,
      meetingType: rejTpl.meetingType,
      domain: rejTpl.domain,
      location: rejTpl.location,
      recurrence: 'NONE',
      organizer: rejTpl.organizer,
      participants: rejTpl.participants,
      invitedGroupIds: [],
      userStatus: 'DECLINED',
      isRejectedByAi: true,
      aiEvaluation: {
        utilityScore: rejTpl.score,
        priority: rejTpl.priority,
        recommendedAction: 'AUTO_DECLINE',
        shortReason: rejTpl.reason,
        drivers: {
          stakeholderFactor: 'Bassa criticità gerarchica.',
          teamRedundancy: 'Reparto già coperto da altri partecipanti.',
          skillAndAutonomy: `Basso impatto per il ruolo Lead in ambito ${rejTpl.domain}.`,
          availabilityCheck: 'Focus time preservato dall’AI.',
        },
      },
    };

    this.events = [...this.events, acceptedEvent, rejectedEvent];

    return {
      accepted: [acceptedEvent],
      rejected: [rejectedEvent],
    };
  }
}
