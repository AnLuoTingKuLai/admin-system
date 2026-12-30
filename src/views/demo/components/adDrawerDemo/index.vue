<template>
  <!-- AdDrawer 抽屉组件演示 -->
  <AdMainContent>
  <div class="ad-drawer-demo">
    <!-- 自动分层（核心功能） -->
    <a-card
      title="自动分层（核心功能）"
      class="ad-drawer-demo__card"
    >
      <div class="demo-section-title">
        组件不做嵌套：参与分层的抽屉（stackable）页面内再打开一个即自动成为「下一层」，从上一层左缘滑出，层级不限；
        第 2 层起不带遮罩；关闭上一层时级联关闭更晚打开的抽屉。第 2 层使用第二个 AdDrawer 演示
      </div>
      <a-space direction="vertical">
        <a-button
          type="primary"
          @click="mainVisible = true"
        >
          打开第 1 层
        </a-button>
        <div class="demo-state">
          第 1 层 visible：{{ mainVisible }} ／ 第 2 层 visible：{{ secondVisible }}
          <template v-if="mainVisible && secondVisible">
            （此时直接关闭第 1 层，第 2 层会级联关闭）
          </template>
        </div>
      </a-space>

      <!-- 第 1 层 -->
      <AdDrawer
        v-model:visible="mainVisible"
        title="第 1 层抽屉"
      >
        <a-form
          :model="mainForm"
          layout="vertical"
        >
          <!-- 名称 -->
          <a-form-item
            label="名称"
            field="name"
          >
            <a-input
              v-model="mainForm.name"
              placeholder="请输入名称"
            />
          </a-form-item>
          <!-- 联系人 -->
          <a-form-item
            label="联系人"
            field="contact"
          >
            <a-input
              v-model="mainForm.contact"
              placeholder="请输入联系人"
            />
          </a-form-item>
        </a-form>

        <a-button
          type="outline"
          long
          @click="secondVisible = true"
        >
          打开第 2 层抽屉
        </a-button>

        <template #footer>
          <a-space>
            <a-button @click="mainVisible = false">
              取消
            </a-button>
            <a-button
              type="primary"
              @click="mainVisible = false"
            >
              保存
            </a-button>
          </a-space>
        </template>
      </AdDrawer>

      <!-- 第 2 层：页面平级声明，打开时自动分层 -->
      <AdDrawer
        v-model:visible="secondVisible"
        title="第 2 层抽屉"
      >
        <p>从第 1 层打开后，当前抽屉会自动成为下一层。</p>
        <template #footer>
          <a-button @click="secondVisible = false">关闭</a-button>
        </template>
      </AdDrawer>
    </a-card>

    <!-- 基础用法 -->
    <a-card
      title="基础用法"
      class="ad-drawer-demo__card"
    >
      <div class="demo-section-title">默认宽度 480px，从右侧滑出</div>
      <a-button
        type="primary"
        @click="basicVisible = true"
      >
        打开抽屉
      </a-button>

      <AdDrawer
        v-model:visible="basicVisible"
        title="基础抽屉"
      >
        <a-form
          :model="basicForm"
          layout="vertical"
        >
          <!-- 名称 -->
          <a-form-item
            label="名称"
            field="name"
          >
            <a-input
              v-model="basicForm.name"
              placeholder="请输入名称"
            />
          </a-form-item>
          <!-- 备注 -->
          <a-form-item
            label="备注"
            field="remark"
          >
            <a-textarea
              v-model="basicForm.remark"
              placeholder="请输入备注"
            />
          </a-form-item>
        </a-form>

        <template #footer>
          <a-space>
            <a-button @click="basicVisible = false">
              取消
            </a-button>
            <a-button
              type="primary"
              @click="basicVisible = false"
            >
              确定
            </a-button>
          </a-space>
        </template>
      </AdDrawer>
    </a-card>

    <!-- 通过 ref 调用方法 -->
    <a-card
      title="通过 ref 调用方法"
      class="ad-drawer-demo__card"
    >
      <div class="demo-section-title">使用 ref.open() / ref.close() 控制</div>
      <a-space>
        <a-button
          type="primary"
          @click="methodDrawerRef?.open()"
        >
          打开抽屉
        </a-button>
        <a-button @click="methodDrawerRef?.close()">
          关闭抽屉
        </a-button>
      </a-space>

      <AdDrawer
        ref="methodDrawerRef"
        v-model:visible="methodVisible"
        title="通过 ref 调用"
      >
        <p>通过 ref 调用 open / close 方法控制。</p>

        <template #footer>
          <a-button @click="methodVisible = false">关闭</a-button>
        </template>
      </AdDrawer>
    </a-card>
  </div>
  </AdMainContent>
</template>

<script setup lang="ts">
/**
 * AdDrawer 抽屉组件演示：自动分层、基础用法、ref 方法调用
 */
import '../../styles/demo.less';

defineOptions({ name: 'AdDrawerDemo' });

// ====== 自动分层 ======

const mainVisible = ref(false);
const mainForm = reactive({
  name: '',
  contact: ''
});
// 第 2 层抽屉显隐
const secondVisible = ref(false);

// ====== 基础用法 ======

const basicVisible = ref(false);
const basicForm = reactive({
  name: '',
  remark: ''
});

// ====== ref 方法调用 ======

const methodVisible = ref(false);
const methodDrawerRef = ref();
</script>

<style lang="less" scoped>
.ad-drawer-demo__card + .ad-drawer-demo__card {
  margin-top: 16px;
}

.demo-state {
  font-size: 13px;
  color: var(--color-text-2);
}

.demo-tip {
  font-size: 13px;
  color: var(--color-text-3);
}
</style>
