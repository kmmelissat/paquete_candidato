import { parseCsv } from './csv-rows.js';
import { parseDate, planLoad } from './load-planner.js';

const HEADER = 'Id,UpcDescription,UpcCode,CategoryCode,SubCategoryCode,DateAdded,UpdatedDate,AddedBy,ModifiedBy';
const D = '2026-03-10T15:20:00Z,2026-04-02T18:45:00Z,u,u';
const plan = (...lines: string[]) => planLoad(parseCsv([HEADER, ...lines].join('\n')));

describe('planLoad (política de carga del CSV)', () => {
  it('carga una fila válida', () => {
    const result = plan(`1,Leche,778100434956,LAC,LAC-LEC,${D}`);
    expect(result.products).toHaveLength(1);
    expect(result.rejected).toHaveLength(0);
  });

  it('una fila idéntica (mismo Id y UPC) se omite sin ser error', () => {
    const line = `2,Leche,778100434956,LAC,LAC-LEC,${D}`;
    const result = plan(line, line);
    expect(result.products).toHaveLength(1);
    expect(result.duplicatesSkipped).toHaveLength(1);
    expect(result.rejected).toHaveLength(0);
  });

  it('UPC repetido con otro Id va a cuarentena', () => {
    const result = plan(`9,Jugo,731135748917,BEB,BEB-JUG,${D}`, `101,Jugo 2,731135748917,BEB,BEB-JUG,${D}`);
    expect(result.products).toHaveLength(1);
    expect(result.rejected[0]?.reason).toMatch(/duplicado/);
  });

  it.each(['10433218194', '4.24E+11', '32871O122691', ''])('UPC inválido "%s" va a cuarentena', (upc) => {
    const result = plan(`5,X,${upc},BEB,BEB-JUG,${D}`);
    expect(result.products).toHaveLength(0);
    expect(result.rejected[0]?.reason).toMatch(/UpcCode inválido/);
  });

  it('limpia espacios alrededor del UPC', () => {
    expect(plan(`7,Pan, 863794026546 ,PAN,PAN-MOL,${D}`).products[0]?.upcCode).toBe('863794026546');
  });

  it('subcategoría vacía va a cuarentena', () => {
    expect(plan(`14,Nachos,814893252886,SNK,,${D}`).rejected[0]?.reason).toMatch(/SubCategoryCode vacío/);
  });

  it('deduce la categoría vacía desde la subcategoría', () => {
    const result = plan(`1,A,111111111111,LIM,LIM-PAP,${D}`, `13,Toallas,451462704829,,LIM-PAP,${D}`);
    expect(result.products[1]?.categoryCode).toBe('LIM');
  });

  it('subcategoría que pertenece a otra categoría va a cuarentena', () => {
    const result = plan(`1,Leche,778100434956,LAC,LAC-LEC,${D}`, `12,Leche D,166978480180,BEB,LAC-LEC,${D}`);
    expect(result.rejected[0]?.reason).toMatch(/pertenece a "LAC"/);
  });

  it('pasa a mayúsculas códigos en minúsculas', () => {
    const result = plan(`1,Yogur,111111111111,LAC,LAC-YOG,${D}`, `8,Yogur 2,235116155942,lac,lac-yog,${D}`);
    expect(result.products[1]).toMatchObject({ categoryCode: 'LAC', subCategoryCode: 'LAC-YOG' });
  });

  it('une una descripción con coma sin comillas', () => {
    const result = plan(`18,Cereal 500g, Pack 2,930103105183,SNK,SNK-GAL,${D}`);
    expect(result.products[0]?.upcDescription).toBe('Cereal 500g, Pack 2');
  });

  it('permite reutilizar el Id de origen si el UPC es distinto', () => {
    const result = plan(`50,A,111111111111,BEB,BEB-ENE,${D}`, `50,B,222222222222,BEB,BEB-JUG,${D}`);
    expect(result.products).toHaveLength(2);
  });
});

describe('parseDate', () => {
  it('acepta ISO 8601 UTC', () => expect(parseDate('2026-01-15T14:30:00Z')?.converted).toBe(false));
  it('convierte dd/MM/yyyy HH:mm a UTC', () => {
    expect(parseDate('15/03/2026 10:00')?.date.toISOString()).toBe('2026-03-15T10:00:00.000Z');
  });
  it('rechaza fechas imposibles', () => expect(parseDate('31/02/2026 10:00')).toBeNull());
});
