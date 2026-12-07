import { AxiosInstanceBuilder } from '@dile/crud/lib/AxiosInstanceBuilder.js';

let configuration = {
  //baseURL: 'https://timer.escuelait.com',
  baseURL: 'http://localhost',
}

new AxiosInstanceBuilder(configuration);
