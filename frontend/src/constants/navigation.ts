
import {
  LayoutDashboard,
  Route,
  TrainFront,
  ShieldAlert,
  ArrowLeftRight,
  CloudFog,
  BrainCircuit,
  History,
  Bell,
  MessageCircle,
  Settings,
} from 'lucide-react'

export const navigationGroups = [
  {
    title: 'Workspace',
    items: [
      {
        label: 'Dashboard',
        path: '/dashboard',
        icon: LayoutDashboard,
      },
      {
        label: 'Journey Planner',
        path: '/planner',
        icon: Route,
      },
      {
        label: 'Train Search',
        path: '/trains',
        icon: TrainFront,
      },
      {
        label: 'Risk Analysis',
        path: '/risk',
        icon: ShieldAlert,
      },
      {
        label: 'Alternatives',
        path: '/alternatives',
        icon: ArrowLeftRight,
      },
    ],
  },
  {
    title: 'Intelligence',
    items: [
      {
        label: 'Weather & Fog',
        path: '/weather',
        icon: CloudFog,
      },
      {
        label: 'ML Predictions',
        path: '/prediction',
        icon: BrainCircuit,
      },
      {
        label: 'AI Assistant',
        path: '/assistant',
        icon: MessageCircle,
      },
    ],
  },
  {
    title: 'Management',
    items: [
      {
        label: 'My Journeys',
        path: '/journeys',
        icon: History,
      },
      {
        label: 'Notifications',
        path: '/notifications',
        icon: Bell,
      },
      {
        label: 'Settings',
        path: '/settings',
        icon: Settings,
      },
    ],
  },
]
