import * as Blockly from 'blockly';
import { javascriptGenerator } from 'blockly/javascript';
import { pythonGenerator } from 'blockly/python';

export const initCustomBlocks = () => {
  // 1. Bloc : Quand Start est cliqué
  Blockly.Blocks['sr_start'] = {
    init: function () {
      this.appendDummyInput().appendField('🏁 Quand le bouton Start est cliqué');
      this.setNextStatement(true, null);
      this.setColour(30);
    },
  };
  javascriptGenerator.forBlock['sr_start'] = () => '// Début du programme\n';
  pythonGenerator.forBlock['sr_start'] = () => '# Début du programme\n';

  // 2. Bloc : Contrôle de la rampe de feux
  Blockly.Blocks['sr_lights'] = {
    init: function () {
      this.appendDummyInput()
        .appendField('🚦 Rampe de feux :')
        .appendField(
          new Blockly.FieldDropdown([
            ['Allumer tous les feux rouges', 'ALL_RED'],
            ['Éteindre Feu rouge 1', 'OFF_RED_1'],
            ['Éteindre Feu rouge 2', 'OFF_RED_2'],
            ['Allumer Feu vert', 'GREEN'],
          ]),
          'ACTION'
        );
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(290);
    },
  };
  javascriptGenerator.forBlock['sr_lights'] = (block) => {
    const action = block.getFieldValue('ACTION');
    return `setLights('${action}');\n`;
  };
  pythonGenerator.forBlock['sr_lights'] = (block) => {
    const action = block.getFieldValue('ACTION');
    return `voiture.rampe_feux("${action}")\n`;
  };

  // 3. Bloc : Jouer un son
  Blockly.Blocks['sr_sound'] = {
    init: function () {
      this.appendDummyInput()
        .appendField('🔊 Jouer le son')
        .appendField(
          new Blockly.FieldDropdown([
            ['Bip court', 'BEEP_SHORT'],
            ['Bip long', 'BEEP_LONG'],
            ['Ravitaillement', 'PIT_STOP'],
          ]),
          'SOUND'
        );
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(330);
    },
  };
  javascriptGenerator.forBlock['sr_sound'] = (block) => {
    const sound = block.getFieldValue('SOUND');
    return `playSound('${sound}');\n`;
  };
  pythonGenerator.forBlock['sr_sound'] = (block) => {
    const sound = block.getFieldValue('SOUND');
    return `audio.jouer("${sound}")\n`;
  };

  // 4. Bloc : Attendre X secondes (fonction asynchrone native dans JS-Interpreter)
  Blockly.Blocks['sr_wait'] = {
    init: function () {
      this.appendDummyInput()
        .appendField('⏱️ Attendre')
        .appendField(new Blockly.FieldNumber(1, 0.1, 10, 0.1), 'SECONDS')
        .appendField('seconde(s)');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(45);
    },
  };
  javascriptGenerator.forBlock['sr_wait'] = (block) => {
    const sec = block.getFieldValue('SECONDS');
    return `wait(${sec});\n`;
  };
  pythonGenerator.forBlock['sr_wait'] = (block) => {
    const sec = block.getFieldValue('SECONDS');
    return `time.sleep(${sec})\n`;
  };

  // 5. Bloc : Régler la vitesse
  Blockly.Blocks['sr_speed'] = {
    init: function () {
      this.appendDummyInput()
        .appendField('🏎️ Régler la vitesse à')
        .appendField(new Blockly.FieldNumber(60, 0, 100, 5), 'SPEED')
        .appendField('%');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(210);
    },
  };
  javascriptGenerator.forBlock['sr_speed'] = (block) => {
    const speed = block.getFieldValue('SPEED');
    return `setSpeed(${speed});\n`;
  };
  pythonGenerator.forBlock['sr_speed'] = (block) => {
    const speed = block.getFieldValue('SPEED');
    return `voiture.vitesse(${speed})\n`;
  };

  // 6. Bloc : Activer aiguillage stands
  Blockly.Blocks['sr_pit_switch'] = {
    init: function () {
      this.appendDummyInput().appendField('🔀 Activer aiguillage vers Stands');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour(260);
    },
  };
  javascriptGenerator.forBlock['sr_pit_switch'] = () => `switchPitLane(true);\n`;
  pythonGenerator.forBlock['sr_pit_switch'] = () => `piste.aiguillage_stands(True)\n`;

  // 7. Bloc valeur : Carburant actuel
  Blockly.Blocks['sr_fuel_value'] = {
    init: function () {
      this.appendDummyInput().appendField('⛽ Carburant (%)');
      this.setOutput(true, 'Number');
      this.setColour(120);
    },
  };
  javascriptGenerator.forBlock['sr_fuel_value'] = () => ['getFuel()', 0];
  pythonGenerator.forBlock['sr_fuel_value'] = () => ['voiture.carburant', 0];

  // 8. Bloc valeur : État du feu
  Blockly.Blocks['sr_light_state'] = {
    init: function () {
      this.appendDummyInput()
        .appendField('🚦 Feu de la rampe est')
        .appendField(
          new Blockly.FieldDropdown([
            ['Vert', 'GREEN'],
            ['Rouge', 'RED'],
          ]),
          'COLOR'
        );
      this.setOutput(true, 'Boolean');
      this.setColour(290);
    },
  };
  javascriptGenerator.forBlock['sr_light_state'] = (block) => {
    const color = block.getFieldValue('COLOR');
    return [`isLightColor('${color}')`, 0];
  };
  pythonGenerator.forBlock['sr_light_state'] = (block) => {
    const color = block.getFieldValue('COLOR');
    return [`voiture.feu_est("${color}")`, 0];
  };
};
