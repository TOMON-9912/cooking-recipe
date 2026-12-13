<template>
  <div class="rls-table" role="table" aria-label="RLS ポリシー一覧">
    <div class="rls-table-head" role="row">
      <div class="rls-col-op" role="columnheader">種別</div>
      <div class="rls-col-cond" role="columnheader">許可条件</div>
      <div class="rls-col-sql" role="columnheader">SQL</div>
    </div>
    <div class="rls-table-body" role="rowgroup">
      <slot />
    </div>
  </div>
</template>
