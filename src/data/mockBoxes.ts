export interface Box {
  id: string;
  name: string;
  width: number;
  depth: number;
  height: number;
  color: string;
  layout2D: { x: number; z: number };
  layout3D: { x: number; y: number; z: number; rotation?: number };
}

const NAMES = [
  'Колбаса', 'Молоко', 'Сыр', 'Хлеб', 'Масло', 'Йогурт', 'Сок', 'Вода',
  'Крупа', 'Макароны', 'Консервы', 'Печенье', 'Шоколад', 'Чай', 'Кофе', 'Сахар',
  'Мясо', 'Рыба', 'Овощи', 'Фрукты',
];

export const MOCK_BOXES: Box[] = [
  { id: '1', name: NAMES[0], width: 4, depth: 3, height: 2, color: '#e74c3c', layout2D: { x: 0, z: 0 }, layout3D: { x: 2, y: 1, z: 1.5, rotation: 0 } },
  { id: '2', name: NAMES[1], width: 3, depth: 2, height: 2, color: '#3498db', layout2D: { x: 4.2, z: 0 }, layout3D: { x: 6, y: 1, z: 1, rotation: 0 } },
  { id: '3', name: NAMES[2], width: 2, depth: 2, height: 3, color: '#2ecc71', layout2D: { x: 7.5, z: 0 }, layout3D: { x: 9, y: 1.5, z: 1, rotation: 0 } },
  { id: '4', name: NAMES[3], width: 3, depth: 3, height: 1, color: '#f39c12', layout2D: { x: 0, z: 3.2 }, layout3D: { x: 2, y: 3.5, z: 1.5, rotation: 0 } },
  { id: '5', name: NAMES[4], width: 2, depth: 4, height: 2, color: '#9b59b6', layout2D: { x: 3.5, z: 3.2 }, layout3D: { x: 6, y: 3, z: 1, rotation: 0 } },
  { id: '6', name: NAMES[5], width: 4, depth: 2, height: 2, color: '#1abc9c', layout2D: { x: 6, z: 3.2 }, layout3D: { x: 2, y: 5.5, z: 1, rotation: 0 } },
  { id: '7', name: NAMES[6], width: 2, depth: 2, height: 2, color: '#e67e22', layout2D: { x: 10.2, z: 0 }, layout3D: { x: 9, y: 4.5, z: 1, rotation: 0 } },
  { id: '8', name: NAMES[7], width: 3, depth: 2, height: 2, color: '#34495e', layout2D: { x: 0, z: 6.5 }, layout3D: { x: 6, y: 5, z: 1.5, rotation: 0 } },
  { id: '9', name: NAMES[8], width: 2, depth: 3, height: 2, color: '#e91e63', layout2D: { x: 3.2, z: 6.5 }, layout3D: { x: 2, y: 7.5, z: 1, rotation: 0 } },
  { id: '10', name: NAMES[9], width: 4, depth: 2, height: 1, color: '#00bcd4', layout2D: { x: 5.5, z: 6.5 }, layout3D: { x: 6, y: 7, z: 1, rotation: 0 } },
  { id: '11', name: NAMES[10], width: 2, depth: 2, height: 4, color: '#795548', layout2D: { x: 9.8, z: 3.2 }, layout3D: { x: 9, y: 6.5, z: 1, rotation: 0 } },
  { id: '12', name: NAMES[11], width: 3, depth: 3, height: 2, color: '#607d8b', layout2D: { x: 12.2, z: 0 }, layout3D: { x: 2, y: 1, z: 5, rotation: 0 } },
  { id: '13', name: NAMES[12], width: 2, depth: 2, height: 2, color: '#ff5722', layout2D: { x: 0, z: 9.8 }, layout3D: { x: 6, y: 1, z: 5, rotation: 0 } },
  { id: '14', name: NAMES[13], width: 4, depth: 2, height: 2, color: '#4caf50', layout2D: { x: 2.2, z: 9.8 }, layout3D: { x: 2, y: 3.5, z: 5, rotation: 0 } },
  { id: '15', name: NAMES[14], width: 2, depth: 4, height: 1, color: '#2196f3', layout2D: { x: 6.5, z: 9.8 }, layout3D: { x: 6, y: 3, z: 5, rotation: 0 } },
  { id: '16', name: NAMES[15], width: 3, depth: 2, height: 3, color: '#ffeb3b', layout2D: { x: 10.8, z: 6.5 }, layout3D: { x: 9, y: 1.5, z: 5, rotation: 0 } },
  { id: '17', name: NAMES[16], width: 2, depth: 2, height: 2, color: '#8bc34a', layout2D: { x: 12.2, z: 3.2 }, layout3D: { x: 2, y: 5.5, z: 5, rotation: 0 } },
  { id: '18', name: NAMES[17], width: 2, depth: 3, height: 2, color: '#ff9800', layout2D: { x: 14.5, z: 0 }, layout3D: { x: 6, y: 5, z: 5, rotation: 0 } },
  { id: '19', name: NAMES[18], width: 3, depth: 2, height: 2, color: '#673ab7', layout2D: { x: 10.2, z: 9.8 }, layout3D: { x: 9, y: 4.5, z: 5, rotation: 0 } },
  { id: '20', name: NAMES[19], width: 2, depth: 2, height: 2, color: '#009688', layout2D: { x: 13.5, z: 6.5 }, layout3D: { x: 2, y: 7.5, z: 5, rotation: 0 } },
];
