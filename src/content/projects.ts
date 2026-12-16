export type CoverKind = 'galaxy' | 'arm' | 'serial' | 'mars' | 'puzzle'

export type Project = {
  id: string
  index: string
  title: string
  category: string
  summary: string
  features?: string[]
  tech: string[]
  /** Repository URL. `null` hides the repository button. */
  repo: string | null
  /** Live, playable version. Omit when there is none. */
  live?: string
  cover: CoverKind
  featured?: boolean
}

export const projectsHeading = 'Experiments, ideas, and engineering.'

export const projects: Project[] = [
  {
    id: 'cosmos',
    index: '01',
    title: 'COSMOS',
    category: 'Computer Vision / Scientific Visualization',
    summary:
      'An interactive universe simulation that allows users to manipulate a procedural galaxy using webcam-based hand tracking.',
    features: [
      'Procedural spiral galaxy',
      'Approximately 72,000 shader-rendered particles',
      'Real-time hand tracking',
      'Gesture-based rotation and scaling',
      'Interactive particle manipulation',
    ],
    tech: ['Python', 'OpenCV', 'JavaScript', 'Vite', 'WebSockets', 'Shader-based rendering'],
    repo: 'https://github.com/obamaeverywhere/COSMOS',
    cover: 'galaxy',
    featured: true,
  },
  {
    id: 'robotic-arm',
    index: '02',
    title: '3-DOF Robotic Arm',
    category: 'Robotics / Inverse Kinematics',
    summary:
      'A robotic manipulator simulation involving robot modeling, inverse kinematics, and joint control.',
    tech: ['ROS 2 Humble', 'Python', 'C++', 'URDF', 'Xacro', 'RViz'],
    repo: null,
    cover: 'arm',
  },
  {
    id: 'arduino-ros2',
    index: '03',
    title: 'Arduino + ROS 2',
    category: 'Embedded Systems / Robotics',
    summary:
      'A hardware-software integration experiment connecting Arduino serial communication with ROS 2 nodes.',
    tech: ['Arduino', 'Python', 'ROS 2', 'Serial Communication'],
    repo: null,
    cover: 'serial',
  },
  {
    id: 'mars-outpost',
    index: '04',
    title: 'Mars Outpost',
    category: 'Space Technology / Mobile Development',
    summary:
      'A Martian exploration application concept focused on surface mapping, location exploration, and route visualization using NASA mission data.',
    tech: ['Flutter', 'Dart', 'NASA data exploration'],
    repo: null,
    cover: 'mars',
  },
  {
    id: 'gesture-puzzle',
    index: '05',
    title: 'Gesture Puzzle',
    category: 'Computer Vision / Game Development',
    summary:
      'A webcam puzzle game. Show an open palm to take a selfie, then rebuild the shuffled photo by pinching tiles and dragging them in mid-air.',
    features: [
      'Hand tracking with MediaPipe',
      'Pinch, fist, palm and thumbs-up gestures',
      'Classic and jigsaw modes, four difficulties',
      'Browser version that runs on the device',
    ],
    tech: ['Python', 'OpenCV', 'MediaPipe', 'pygame-ce', 'JavaScript', 'WebAssembly'],
    repo: 'https://github.com/obamaeverywhere/PuzzleGame',
    live: 'https://obamaeverywhere.github.io/PuzzleGame/',
    cover: 'puzzle',
  },
]
