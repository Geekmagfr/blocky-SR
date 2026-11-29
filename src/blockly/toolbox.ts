export const toolboxConfig = {
  kind: 'categoryToolbox',
  contents: [
    {
      kind: 'category',
      name: 'Événements',
      colour: '30',
      contents: [{ kind: 'block', type: 'sr_start' }],
    },
    {
      kind: 'category',
      name: 'Actionneurs',
      colour: '210',
      contents: [
        { kind: 'block', type: 'sr_speed' },
        { kind: 'block', type: 'sr_lights' },
        { kind: 'block', type: 'sr_pit_switch' },
      ],
    },
    {
      kind: 'category',
      name: 'Contrôle',
      colour: '45',
      contents: [
        { kind: 'block', type: 'sr_wait' },
        { kind: 'block', type: 'controls_if' },
        { kind: 'block', type: 'controls_whileUntil' },
      ],
    },
    {
      kind: 'category',
      name: 'Capteurs & Logique',
      colour: '120',
      contents: [
        { kind: 'block', type: 'sr_fuel_value' },
        { kind: 'block', type: 'sr_light_state' },
        { kind: 'block', type: 'logic_compare' },
        { kind: 'block', type: 'math_number' },
      ],
    },
    {
      kind: 'category',
      name: 'Sons',
      colour: '330',
      contents: [{ kind: 'block', type: 'sr_sound' }],
    },
  ],
};
