export type SkillGroup = {
  title: string
  note: string
  items: string[]
}

export const skillsHeading = 'My engineering toolbox.'

export const skills: SkillGroup[] = [
  {
    title: 'Programming',
    note: 'Languages',
    items: ['Python', 'C++', 'Java', 'Dart', 'JavaScript'],
  },
  {
    title: 'AI & Computer Vision',
    note: 'Perception',
    items: ['OpenCV', 'Computer Vision', 'Machine Learning', 'Hand Tracking', 'Image Processing'],
  },
  {
    title: 'Robotics',
    note: 'Physical systems',
    items: ['ROS 2', 'URDF', 'Xacro', 'RViz', 'Arduino', 'Inverse Kinematics'],
  },
  {
    title: 'Development',
    note: 'Tooling',
    items: ['Git', 'GitHub', 'Flutter', 'Linux', 'Vite', 'WebSockets'],
  },
  {
    title: 'Computer Science',
    note: 'Foundations',
    items: [
      'Data Structures',
      'Algorithms',
      'Graph Theory',
      'DFS',
      'BFS',
      'Topological Sorting',
      'Shortest Paths',
    ],
  },
]
