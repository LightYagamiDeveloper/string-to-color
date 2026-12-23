import stc = require('../index');

const fromString: string = stc('hello');
const fromObject: string = stc({ any: 'object' });

export { fromString, fromObject };
