import { describe, it, expect } from 'vitest';
import { COMMON_PATH, START_INDICES, HOME_STRETCH_ENTRANCE, HOME_STRETCHES, BASE_COORDINATES } from '../utils/pathMapping';

describe('pathMapping', () => {
  it('COMMON_PATH has 52 cells', () => {
    expect(COMMON_PATH).toHaveLength(52);
  });

  it('START_INDICES are defined for all colors', () => {
    expect(START_INDICES.red).toBeDefined();
    expect(START_INDICES.green).toBeDefined();
    expect(START_INDICES.yellow).toBeDefined();
    expect(START_INDICES.blue).toBeDefined();
  });

  it('HOME_STRETCH_ENTRANCE are defined for all colors', () => {
    expect(HOME_STRETCH_ENTRANCE.red).toBeDefined();
    expect(HOME_STRETCH_ENTRANCE.green).toBeDefined();
    expect(HOME_STRETCH_ENTRANCE.yellow).toBeDefined();
    expect(HOME_STRETCH_ENTRANCE.blue).toBeDefined();
  });

  it('HOME_STRETCHES have 5 cells each', () => {
    expect(HOME_STRETCHES.red).toHaveLength(5);
    expect(HOME_STRETCHES.green).toHaveLength(5);
    expect(HOME_STRETCHES.yellow).toHaveLength(5);
    expect(HOME_STRETCHES.blue).toHaveLength(5);
  });

  it('BASE_COORDINATES have 4 pawns each', () => {
    expect(BASE_COORDINATES.red).toHaveLength(4);
    expect(BASE_COORDINATES.green).toHaveLength(4);
    expect(BASE_COORDINATES.yellow).toHaveLength(4);
    expect(BASE_COORDINATES.blue).toHaveLength(4);
  });
});
