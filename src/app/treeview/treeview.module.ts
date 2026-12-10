import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TreeviewComponent } from './treeview.component';
import { PhaseBlockComponent } from '../phase-block/phase-block.component';
import { PhaseMenuComponent } from '../phase-menu/phase-menu.component';
import { PhaseDialogComponent } from '../phase-dialog/phase-dialog.component';

@NgModule({
  declarations: [
    TreeviewComponent,
    PhaseBlockComponent,
    PhaseMenuComponent,
    PhaseDialogComponent
  ],
  imports: [
    CommonModule
  ],
  exports: [
    TreeviewComponent
  ]
})
export class TreeviewModule { }
