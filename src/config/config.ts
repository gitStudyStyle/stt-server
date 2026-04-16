import { readFileSync } from 'fs';
import * as yaml from 'js-yaml';
import { join } from 'path';

const CONFIG_PRODUCTION = 'production.yaml';
const CONFIG_DEVELOP = 'develop.yaml';

export default () => {
  return yaml.load(
    process.env.NODE_ENV == 'prod'
      ? readFileSync(join(__dirname, CONFIG_PRODUCTION), 'utf8')
      :  readFileSync(join(__dirname, CONFIG_DEVELOP), 'utf8')
      
  );
};
