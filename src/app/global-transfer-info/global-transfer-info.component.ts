import { NamePromptDialogComponent } from '../modals/name-prompt-dialog/name-prompt-dialog.component';
import { SnackbarService } from '../services/notifications/snackbar.service';
import { Component, OnInit } from '@angular/core';
import { MatDialogRef, MatDialog } from '@angular/material/dialog';
import { TorrentDataStoreService } from 'src/app/services/torrent-management/torrent-data-store.service';
import { GlobalTransferInfo, MainData } from 'src/utils/Interfaces';
import { UnitsHelperService } from 'src/app/services/units-helper.service';
import { ThemeService } from 'src/app/services/theme.service';
import { Observable } from 'rxjs';
import { NetworkConnectionInformationService } from 'src/app/services/network/network-connection-information.service';
import { RateLimitsDialogComponent } from '../modals/rate-limits-dialog/rate-limits-dialog.component';
import { IsMobileUser } from 'src/utils/Helpers';
import { TorrentFilter, TorrentFilterService } from '../services/torrent-filter-service.service';
import { PrettyPrintTorrentDataService } from '../services/pretty-print-torrent-data.service';
import { ApplicationConfigService } from '../services/app/application-config.service';
import { StatisticsDialogComponent } from '../modals/statistics-dialog/statistics-dialog.component';
import { SettingsComponent } from '../modals/settings/settings.component';

@Component({
  selector: 'app-global-transfer-info',
  templateUrl: './global-transfer-info.component.html',
  styleUrls: ['./global-transfer-info.component.scss']
})
export class GlobalTransferInfoComponent implements OnInit {

  public mainData: MainData = null;
  public data: GlobalTransferInfo = null;

  public isAltSpeedEnabled: boolean;
  public refreshInterval = -1;

  public filteringBy: TorrentFilter = { type: 'filter_status', value: 'All' };

  public isDarkTheme: Observable<boolean>;
  public isMobileUser = IsMobileUser();

  // Toggle filter views
  public filterStatusOpen: boolean;
  public filterTrackersOpen: boolean;
  public filterCategoriesOpen: boolean;
  public filterTagsOpen: boolean;

  constructor(private data_store: TorrentDataStoreService, private networkInfo: NetworkConnectionInformationService, private units_helper:
              UnitsHelperService, public pp: PrettyPrintTorrentDataService, private rateLimitDialog: MatDialog, private filterService: TorrentFilterService, 
              private theme: ThemeService, private appConfig: ApplicationConfigService, public statisticsDialog: MatDialog,
              private snackbar: SnackbarService) { }

  ngOnInit(): void {
    this.isDarkTheme = this.theme.getThemeSubscription();
    // Subscribe to any changes with data store
    this.data_store.GetTorrentDataSubscription().subscribe((res: MainData) => {
      if(res) {
        this.mainData = res;
        this.handleDataChange(res.server_state);
      }
    });

    // Store refresh interval & subscribe to any changes
    this.refreshInterval = this.networkInfo.getRefreshInterval();
    this.networkInfo.get_network_change_subscription()
    .subscribe(newInterval => {
      this.refreshInterval = this.networkInfo.getRefreshInterval();
    })

    this.appConfig.getUserPreferencesSubscription().subscribe(userPref => {
      this.filterStatusOpen = userPref.web_ui_options?.filters?.status_open;
      this.filterTrackersOpen = userPref.web_ui_options?.filters?.tracker_open;
      this.filterCategoriesOpen = userPref.web_ui_options?.filters?.category_open;
      this.filterTagsOpen = userPref.web_ui_options?.filters?.tag_open;
    })
  }

  public toggleTheme(): void {
    this.theme.setDarkTheme(!this.theme.getCurrentValue());
  }

  toggleStatus() { this.appConfig.toggleFilterStatusOpen() }
  toggleTrackers() { this.appConfig.toggleFilterTrackersOpen() }

  trackerList() {
    let trackers = [];
    for(let t in this.mainData?.trackers)
      trackers.push(t)

    return trackers;
  }

  toggleCategories() { this.appConfig.toggleFilterCategoriesOpen() }
  toggleTags() { this.appConfig.toggleFilterTagsOpen() }

  categoryList(): string[] { return Object.keys(this.mainData?.categories || {}).sort(); }

  tagList(): string[] { return [...(this.mainData?.tags || [])].sort(); }

  categoryCount(category: string): number {
    return (this.mainData?.torrents || []).filter(tor => (tor.category || '') === category).length;
  }

  tagCount(tag: string): number {
    return (this.mainData?.torrents || [])
      .filter(tor => tag === '' ? !tor.tags : tor.tags?.split(', ').includes(tag)).length;
  }

  createCategory() {
    NamePromptDialogComponent.ask(this.statisticsDialog, { title: 'New category', label: 'Category name' }).subscribe(name =>
      this.data_store.CreateCategory(name).subscribe(null, () => this.showError('Could not create the category.')));
  }

  createTags() {
    NamePromptDialogComponent.ask(this.statisticsDialog, { title: 'New tags', label: 'Tags, comma separated' }).subscribe(tags =>
      this.data_store.CreateTags(tags).subscribe(null, () => this.showError('Could not create the tags.')));
  }

  private showError(message: string) { this.snackbar.enqueueSnackBar(message, { type: 'error' }); }

  handleFilterCategorySelect(category: string) {
    this.filteringBy = { type: 'filter_category', value: category };
    this.filterService.updateFilter(this.filteringBy);
  }

  handleFilterTagSelect(tag: string) {
    this.filteringBy = { type: 'filter_tag', value: tag };
    this.filterService.updateFilter(this.filteringBy);
  }

  openSettingsDialog() {
    this.statisticsDialog.open(SettingsComponent, {
      panelClass: "generic-dialog",
      minWidth: "60%",
      height: "85vh",
      autoFocus: false,
      disableClose: true
    });
  }

  openStatisticsDialog() {
    let options: any = {
      disableClose: false,
      panelClass: "generic-dialog",
      data: this.data
    };

    this.statisticsDialog.open(StatisticsDialogComponent, options)
  }

  handleDataChange(newData: GlobalTransferInfo): void {
    this.data = newData;
    this.isAltSpeedEnabled = this.data.use_alt_speed_limits;
  }

  handleDownloadLimitSelect() {
    this.rateLimitDialog.open(RateLimitsDialogComponent, {
      autoFocus: false,
      data: {
        for: 'Download',
        currentLimit: this.data.dl_rate_limit
      },
      panelClass: "generic-dialog"
    });
  }

  handleUploadLimitSelect() {
    this.rateLimitDialog.open(RateLimitsDialogComponent, {
      autoFocus: false,
      data: {
        for: 'Upload',
        currentLimit: this.data.dl_rate_limit
      },
      panelClass: "generic-dialog"
    });
  }

  handleFilterStatusSelect(filterChosen: any) {
    let chosen: TorrentFilter = { type: 'filter_status', value: filterChosen }
    this.filteringBy = chosen;

    this.filterService.updateFilter(chosen);
  }

  handleFilterTrackerSelect(trackerChosen: string) {
    let chosen: TorrentFilter = { type: 'filter_tracker', value: trackerChosen }
    this.filteringBy = chosen;

    this.filterService.updateFilter(chosen)
  }

  handleSlideToggle(): void {
    this.toggleTheme();
  }

  isDarkThemeEnabled(): boolean {
    return this.theme.getCurrentValue();
  }

  isSelected(chip: string, type: TorrentFilter['type'] = 'filter_status') {
    return this.filteringBy.type === type && this.filteringBy.value === chip;
  }

  async toggleAltSpeedLimits() {
    this.isAltSpeedEnabled = !this.isAltSpeedEnabled
    await this.data_store.ToggleAltSpeedLimits();
  }

  getDownloadSpeedString() {
    return `${this.units_helper.GetFileSizeString(this.data.dl_info_speed)}/s`;
  }

  getDownloadedString() {
    return `${this.units_helper.GetFileSizeString(this.data.dl_info_data)}`;
  }

  getUploadSpeedString() {
    return `${this.units_helper.GetFileSizeString(this.data.up_info_speed)}/s`;
  }

  getUploadedString() {
    return `${this.units_helper.GetFileSizeString(this.data.up_info_data)}`;
  }

  getDownLimitString() {
    return (this.isAltSpeedEnabled || this.data.dl_rate_limit > 0) ? `[${this.units_helper.GetFileSizeString(this.data.dl_rate_limit)}/s]` : '';
  }

  getUpLimitString() {
    return (this.isAltSpeedEnabled || this.data.up_rate_limit > 0) ? `[${this.units_helper.GetFileSizeString(this.data.up_rate_limit)}/s]` : '';
  }

  getFreeSpaceOnDisk() {
    return `${this.units_helper.GetFileSizeString(this.data.free_space_on_disk)}`;
  }

  isLoading(): boolean {
    return !this.data;
  }

}
