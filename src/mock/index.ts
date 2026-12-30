import { isMockEnabled } from '@/mock/utils';
import { parseUrlParams } from '@/utils/queryParams';

// 统一获取 mockMapApi
function formatModules (_modules: any, attrKey:string) {
  const result:any[] = [];
  Object.keys(_modules).forEach((key) => {
    const defaultModule: any[] = _modules[key][attrKey];
    if (defaultModule) {
      result.push(...defaultModule);
    }
  });
  return result;
}
export interface MockOptions {
  url: string;
  type: string;
  body: string;
}

// 循环注册 Mock
function loopRegistrationMocl (Mock: any, arr: any[]) {
  arr.forEach((item) => {
    // 结尾锚点避免 update 误匹配 updateMenus、delete 误匹配 deleteCheck；GET 兼容 query
    const urlReg = new RegExp(`^/mock${item.url}(?:\\?.*)?$`);
    Mock.mock(urlReg, item.method.toLowerCase(), (options: MockOptions) => {
      let params: Record<string, any> = {};

      if (item.method.toLowerCase() === 'get') {
      // GET 请求参数从 URL query 获取
        params = parseUrlParams(options.url);
      } else if (item.method.toLowerCase() === 'post') {
      // POST 请求参数从 body 获取
        try {
          params = JSON.parse(options.body || '{}');
        } catch (error) {
          params = {};
        }
      }

      console.log('Mock 拦截:', item.url, 'method:', item.method);
      console.log('Mock params', params);
      // 返回数据可以根据 params 或 item.data 自定义
      const _returnData = item.dataCallbackFn({ params, options });
      const returnData = {
        ...{
          code: 0,
          message: '成功'
        },
        ..._returnData
      };
      console.log('Mock returnData', returnData);
      return _returnData;
    });
  });
}

let mockApiList: string[] = [];
// production 构建时该分支被静态移除，mockjs 与 mock 模块不会打进产物
if (import.meta.env.VITE_MODE !== 'production' && isMockEnabled()) {
  const { default: Mock } = await import('mockjs');
  const moduleLoaders = import.meta.glob('./modules/*.ts');
  const moduleList = await Promise.all(Object.values(moduleLoaders).map(loader => loader()));
  const mockMapApi = formatModules(moduleList, 'mockMapApi');
  loopRegistrationMocl(Mock, mockMapApi);

  mockApiList = mockMapApi.filter(item => {
    return item.mock !== false;
  }).map(item => item.url);
  console.log('mockApiList', mockApiList);
}
export {
  mockApiList
};
