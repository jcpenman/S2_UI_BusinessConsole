// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

var PanelDirective = Classes
		.extend({
			$scope : null,
			$treeElement : null,
			$attrs : null,
			$controller : null,
			$log : null,

			init : function(scope, element, attrs, controller, log, compile,EventBus,SharedService,RootService) {
				this.$scope = scope;
				this.$attrs = attrs;
				this.$controller = controller;
				this.defineListeners();
				this.defineScope();
				this.$log = log;
				this.$compile = compile;
				this.eventBus = EventBus;
				this.sharedService = SharedService;
				this.rootService = RootService;
				var _this = this;
				
				var resolveBindings = function(){
					var divElement = jQuery('<div></div>').addClass('panel-header').addClass('panel-header-aligned');
					var titleElement = jQuery('<div></div>').addClass('panel-header-text').html(_this.$scope.$eval(attrs['bcTitle']));
					if(_this.$attrs['titleDataBinding'] !=undefined && _this.$attrs['titleDataBinding'] === "yes"){
						_this.$scope.$watch((_this.$attrs['bcTitle']),function(){
							titleElement.html(_this.$scope.$eval(_this.$attrs['bcTitle']));
						});
					}
			
					if(_this.$attrs['bcTitleHint'] != undefined){
						_this.$scope.$watch((_this.$attrs['bcTitleHint']),function(){
							titleElement.addClass('hint--top').attr('data-hint',(_this.$scope.$eval(_this.$attrs['bcTitleHint'])));
						});
					}
							
					divElement.append(titleElement);
					// Refresh
					if (_this.$attrs['refreshCallback'] != undefined) {
						var refreshElement = jQuery('<div></div>').addClass('refresh_setting_panel');
						var refreshDiv2 = jQuery('<div></div>').addClass('refresh_panel').addClass('hint--top').attr('data-hint', _this.rootService.showTooltip('REFRESH'));
						var refreshImgElement = jQuery('<img></img>').addClass('refresh-icon').attr('src','/socialBPMCommon/images/blank.gif').attr('alt', 'refresh');
						refreshDiv2.append(refreshImgElement);
						refreshDiv2.on('click', function(event) {
							_this.$scope.$eval(_this.$attrs['refreshCallback']);
						});
						refreshElement.append(refreshDiv2);
						divElement.append(refreshElement);
					}

					// Edit
					if (_this.$attrs['editCallback'] != undefined) {
						var editElement = jQuery('<div></div>').addClass('chart-menu').addClass('hint--top').attr('data-toggle', 'modal').attr('data-hint',_this.rootService.showTooltip('SETTINGS'));
						var editImgElement = jQuery('<img></img>').addClass('chart-settings-icon').attr('src','/socialBPMCommon/images/blank.gif').attr('alt', 'settings');
						editElement.append(editImgElement);
						editElement.on('click', function(event) {
							_this.$scope.$eval(_this.$attrs['editCallback']);
							/*titleElement.html(scope.$eval(attrs['bcTitle']));*/
						});
						divElement.append(editElement);
					}

				// Expand
				if (_this.$attrs['expandCallback'] != undefined) {
					var expandElement = jQuery('<div></div>').addClass('chart-refresh-panel').addClass('hint--top').attr('data-hint', _this.rootService.showTooltip('EXPAND'));
					var expandImgElement = jQuery('<img"></img>').addClass('chart-expand').attr('alt','expand');
					expandElement.append(expandImgElement);
					expandElement.on('click', function(event) {
						_this.$scope.$eval(_this.$attrs['expandCallback']);
					});
					divElement.append(expandElement);
				}

				element.prepend(_this.$compile(divElement)(scope));
				// prepend the below element
				/*
				 * 
				 * <div class="panel-header panel-header-aligned"> <div
				 * class="panel-header-text"
				 * id="bc-panel-as-header">{{headerPanelText}}</div> <div
				 * class="refresh_setting_panel"> <div id="refreshStream"
				 * class="refresh_panel hint--top"
				 * data-hint="{{showTooltip('REFRESH')}}"
				 * data-ng-click="refreshActivityStream()"> <img
				 * class="refresh-icon"
				 * src=""
				 * alt="refresh"> </img> </div> </div> </div>
				 */

			}
				
				if(Object.keys(this.sharedService.i18n).length > 1){
					resolveBindings();
				}else{
					this.eventBus.addEventListener(EventConstants.LOCALIZATION_CONSTANTS_INITIALIZED,function(){
						resolveBindings();
					});
				}
				
				
			/*	var logger = log.getInstance('PanelDirective', scope
						.getLogLevel());*/
				
			},

			/**
			 * Initialize listeners needs to be overrided by the subclass. Don't
			 * forget to call _super() to activate
			 */
			defineListeners : function() {
				this.$scope.$on('$destroy', this.destroy.bind(this));
			},

			/**
			 * Use this function to define all scope objects. Give a way to
			 * instantaly view whats available publicly on the scope.
			 */
			defineScope : function() {
				// OVERRIDE
			},

			/**
			 * Triggered when controller is about to be destroyed, clear all
			 * remaining values.
			 */
			destroy : function(event) {
				this.eventBus.removeEventListener(EventConstants.LOCALIZATION_CONSTANTS_INITIALIZED);
			}
		});

angular.module('SBPM.paneldirective', []).directive(
		'bcPanel',
		[
				'$log','$compile','EventBus','SharedService','RootService',
				function($log,$compile,EventBus,SharedService,RootService) {
					return {
						restrict : 'E, A, C',
						link : function($scope, element, attrs, controller) {
							new PanelDirective($scope, element, attrs,
									controller, $log,$compile,EventBus,SharedService,RootService);
						}
					};
				} ]);
