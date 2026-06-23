// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

var AABaseController = Classes.extend({

			$scope : null,
			eventBus : null,
			restClient : null,

			/**
			 * Initialize Controller
			 * 
			 * @param $scope:current controller scope
			 * @param EventBus: Global Event Bus
			 */
			init : function($scope, EventBus, RestClient) {
				this.$scope = $scope;
				this.$scope.instance = "AABaseController";
				if (EventBus) {
					this.eventBus = EventBus;
					$scope.eventBus = EventBus;
				}
				if (RestClient) {
					this.restClient = RestClient;
					$scope.restClient = RestClient;
				}
				this.defineListeners();
				this.defineScope();

			},

			/**
			 * Initialize listeners needs to be overrided by the subclass. Need to invoke _super() to activate
			 */
			defineListeners : function() {
				this.eventBus.addEventListener(EventConstants.UPDATE_CASE_TASK_BUSINESS_LOOKUP,this._handleEvents.bind(this));
				this.eventBus.addEventListener("AA_OBJECT_RECORD_CHANGE", this._handleEvents.bind(this));
				
				this.$scope.$on('$destroy', this.destroy.bind(this));
			},
            
			/**
			 * Triggered when controller is about to be destroyed, clear all remaining
			 * values.
			 */
			destroy : function(event) {
				this.eventBus.removeEventListener(EventConstants.UPDATE_CASE_TASK_BUSINESS_LOOKUP, this._handleEvents.bind(this));
				this.eventBus.removeEventListener("AA_OBJECT_RECORD_CHANGE",this._handleEvents.bind(this));
			},
			
			_handleEvents : function(eventType, payload, context) {
				var $scope = this.$scope;
				switch (eventType) {
				case EventConstants.UPDATE_CASE_TASK_BUSINESS_LOOKUP:
					$scope._Data[payload.fieldId] = payload.username;
					break;
				case "AA_OBJECT_RECORD_CHANGE":
                    if(payload.AAObjectName && payload.AAObjectRecordID 
                            && payload.AAObjectName === $scope.config.params.AAObjectName) {
                             //Needed for "Reset"
                             $scope.config.params.AAObjectID = "";
                             $scope.config.params.AAObjectRecordID = payload.AAObjectRecordID;
                             
                             $scope.loadData();
                         }
                         
                         if(payload.AAObjectID && payload.AAObjectRecordID 
                            && payload.AAObjectID === $scope.config.params.AAObjectID) {
                             //Needed for "Reset"
                             $scope.config.params.AAObjectName = "";
                             $scope.config.params.AAObjectRecordID = payload.AAObjectRecordID;
                             
                             $scope.loadData();
                         }
					break;
				case "AA_GADGET_MODE_CHANGE":
					if(payload.AAObjectName && payload.isNewMode 
                       && payload.AAObjectName === $scope.config.params.AAObjectName) {
						$scope.config.params.isNewMode = payload.isNewMode;
						$scope.initData();
					}
					break;
				}
			},
			
			/**
			 * Use this function to define all scope objects. Give a way to instantaly
			 * view whats available publicly on the scope.
			 */
			defineScope : function() {
				var $scope = this.$scope;
				
				$scope.launchLookUpDialog = function(lookupObjectId,
						searchText, callBackEvents, fieldId, parameters) {
					var payload = {};
					payload.lookupObjectId = lookupObjectId;
					payload.searchText = searchText;
					payload.fieldId = fieldId;
					if (parameters != undefined) {
						payload.parameters = parameters;
					}
					payload.callBackEvents = [];
					if (callBackEvents) {
						payload.callBackEvents = payload.callBackEvents
								.concat(callBackEvents);
					}
					payload.callBackEvents
							.push(EventConstants.STANDARD_ACTION_USER_SELECTION);
					$scope.eventBus.fireEvent(EventConstants.LAUNCH_LOOKUP_MODAL,
							payload);
				}
				$scope.loadData = function() {

					if (($scope.config.params.AAObjectName != "" || $scope.config.params.AAObjectID != "")
						 && ($scope.config.params.AAObjectRecordID != "" || 
								 ($scope.config.params.caseInstanceId && $scope.config.params.caseInstanceId != ""))
						 && !$scope.isNewMode) {

						var pathParams = $scope.buildPathParams();

						// REST Invoke
						$scope.restClient.invoke($scope.URLS.AA_OBJECT_DATA_GET,
							function(response, status, headers,config, $scope) {
								var _response = response;

								// To move the key-value pairs
								// inside "additionalProperties" to
								// one level outside
								jQuery.each(response.additionalProperties,
										function(tableColumn,value) {
											if (value != null) {
													if (value.uri == undefined) {
														if (value.content != undefined) {
															_response[tableColumn] = value.content;
														} else {
															_response[tableColumn] = value;
														}
													} else {
														if (value.displayValue != undefined) {
															_response[tableColumn] = value.displayValue;
														} else {
															_response[tableColumn] = "";
														}
													}
												} else {
												_response[tableColumn] = "";
											  }
										});

								//To remove the "additionalProperties" key from response
								if (_response.additionalProperties) {
									delete _response.additionalProperties;
								}

								$scope.originalObjectDetails = angular.copy(_response);
								$scope._Data = $scope.preProcessData(_response, $scope._FieldTypeMap);
								//console.log("LoadData testing...")
							},
							function(error) {
								$scope.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR + $scope.URLS.AA_OBJECT_DATA_GET.url,"source":$scope.instance});
							}, null, null, $scope, pathParams);
					}
				}
				
				// Pre processing the data for Multi checkbox and TIME fields
				$scope.preProcessData = function(iData, iFieldTypeMap){
					if (iData) {
						iData = angular.copy(iData);
						for(var key in iFieldTypeMap){
							if(iFieldTypeMap.hasOwnProperty(key)){
								var fields = iFieldTypeMap[key];
								switch(key){
									case "MULTI_CHECK_BOX" :
										for(var i = 0 ; i < fields.length ; i++){
											var field = fields[i];
											if (iData[field] && iData[field].contains(",")) {
												iData[field] = iData[field].split(",");
											} else {
												iData[field] = [iData[field]];
											}
										}
										break;
									case "TIME" :
										for(var i = 0 ; i < fields.length ; i++){
											var field = fields[i];
											var localTime = moment().format('YYYY-MM-DD');
											if (iData[field]) {
												var proposedDate = localTime + "T" + iData[field];
												if(moment(proposedDate).isValid()){
													iData[field] = proposedDate;
												}
											} else {
												//If the time is not defined set it to midnight 12:0:0:00 AM
												iData[field] = moment()._d.setHours(0,0,0,0);
											}
										}
										break;
									case "RICHTEXT_AREA" : 
										for(var i = 0 ; i < fields.length ; i++){
											var field = fields[i];
											if(iData[field]){												
												var html = iData[field].replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"');
												iData[field] = html;
											}
										}
										break;
								} //Switch
							}
						}//For
					}
					return iData;			
				}
				
				// Post processing the data for Multi checkbox and TIME fields
				$scope.postProcessData = function(iData, iFieldTypeMap){
					if (iData) {
						iData = angular.copy(iData);
						for(var key in iFieldTypeMap){
							if(iFieldTypeMap.hasOwnProperty(key)){
								var fields = iFieldTypeMap[key];
								switch(key){
									case "MULTI_CHECK_BOX" :
										for(var i = 0 ; i < fields.length ; i++){
											var field = fields[i];
											if (iData[field]){
												iData[field] = $scope.arrayToCsv(iData[field]);
											}
										}
										break;
									case "TIME" :
										for(var i = 0 ; i < fields.length ; i++){
											var field = fields[i];
											if (iData[field] && ((moment()._d.setHours(0,0,0,0) - iData[field]) != 0)) {
												var date = new Date(iData[field]);
												var time = date.toISOString().split("T")[1];
												iData[field] = time;
											} else {
												iData[field] = "";
											}
										}
									case "DATE" :
										for(var i = 0 ; i < fields.length ; i++){
											var field = fields[i];
											if(iData[field] != "")
												iData[field] = moment(iData[field]).format("YYYY-MM-DD"); 
										}
								} //Switch
							}
						} //For
					}
					return iData;	
				}
				
				$scope.arrayToCsv = function(inputArray){
					var csv = "";
					for(var i = 0 ; i < inputArray.length ; i++){
						var element = inputArray[i];
						if(element != null && element != undefined && element.toString().trim() != ""){
							if( csv == "" )
								csv = inputArray[i];
							else
								csv = csv + "," + inputArray[i];
						}
					}
					return csv;
				}
				
				$scope.updateObjectRecord = function() {
					var pathParams = $scope.buildPathParams();
					var originalBusinessData = $scope.originalObjectDetails;

					//To filter out the "ReadOnly" fields, if not REST call fails.
					var newData = $scope.postProcessData($scope._Data, $scope._FieldTypeMap);
					var keys = findDifferences(originalBusinessData, newData);
					
					var payLoad = {};
					payLoad["additionalProperties"] = {};

					for ( var key in keys) {
						if (keys.hasOwnProperty(key) && key != "duration"
								&& key != "recordPermissions") {
							payLoad["additionalProperties"][key] = keys[key]; // extract modified value
							//$scope.originalObjectDetails[key] = newData[key]; // updating original copy
						}
					}

					$scope.restClient.invoke($scope.URLS.AA_OBJECT_RECORD_UPDATE,
									function(response) {$scope.initData();
														$scope.eventBus.fireEvent(NotificationConstants.SUCCESS,
														MessageConstants.GENERIC_UPDATE_NOTIFICATION.replace("{0}",$scope.config.params.AAObjectName));
									},
									function(response) {
										if(response == "Please configure Agile App Server URL"){
											$scope.eventBus.fireEvent(NotificationConstants.ERROR, {"message":response,"source":$scope.instance});
										} else {											
											$scope.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR+ $scope.URLS.AA_OBJECT_RECORD_CREATE.url,"source":$scope.instance});
										}
									}, "", payLoad, $scope, pathParams);
				}
				  
				$scope.saveNewObjectRecord = function() {
					console.log("Invoke New Object Record");
					var pathParams = $scope.buildPathParams();
					var payLoad = {};
					payLoad["additionalProperties"] = $scope.postProcessData($scope._Data, $scope._FieldTypeMap);

					$scope.restClient.invoke($scope.URLS.AA_OBJECT_RECORD_CREATE,
                                    function(response) { $scope.initData();
                                                        $scope.eventBus.fireEvent('CASE_OBJECT_CREATED', response);
														$scope.eventBus.fireEvent(NotificationConstants.SUCCESS,
																MessageConstants.CREATE_RECORD_SUCCESS_NOTIFICATION);
									},
									function(response) {
										if(response == "Please configure Agile App Server URL"){
											$scope.eventBus.fireEvent(NotificationConstants.ERROR, {"message":response,"source":$scope.instance});
										} else {											
											$scope.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR+ $scope.URLS.AA_OBJECT_RECORD_CREATE.url,"source":$scope.instance});
										}
									}, "", payLoad, $scope, pathParams);
				}
				$scope.buildPathParams = function() {
					//To construct path parameters
					var pathParam = [];
					if ($scope.config.params.AAObjectName != "") {
						pathParam.push($scope.config.params.AAObjectName);
					} else {
						pathParam.push($scope.config.params.AAObjectID);
					}

					if (!$scope.isNewMode) {
						if ($scope.config.params.caseInstanceId && $scope.config.params.caseInstanceId != "") {
							pathParam.push($scope.config.params.caseInstanceId);
						} else {
							pathParam.push($scope.config.params.AAObjectRecordID);
						}
					}

					return pathParam;
				}

				// Methods for Geo location component
				$scope.getCurrentLocation = function(fieldame) {

					var showPosition = function(position) {
						var latlon = position.coords.latitude + ","
								+ position.coords.longitude;
						$scope.$apply(function() {
							$scope._Data[fieldame] = latlon;
						})
					}

					var showError = function(error) {
						switch (error.code) {
						case error.PERMISSION_DENIED:
							//      x.innerHTML = "User denied the request for Geolocation."
							$scope.currentLocation = "User denied the request for Geolocation."
							break;
						case error.POSITION_UNAVAILABLE:
							//      x.innerHTML = "Location information is unavailable."
							$scope.currentLocation = "Location information is unavailable."
							break;
						case error.TIMEOUT:
							//    x.innerHTML = "The request to get user location timed out."
							$scope.currentLocation = "The request to get user location timed out."
							break;
						case error.UNKNOWN_ERROR:
							//    x.innerHTML = "An unknown error occurred."
							$scope.currentLocation = "An unknown error occurred."
							break;
						}
						$scope.eventBus.fireEvent(NotificationConstants.ERROR,
								scope.currentLocation);
					}
					if (navigator.geolocation) {
						navigator.geolocation.getCurrentPosition(showPosition,
								showError);
					} else {
						$scope.currentLocation = "Geolocation is not supported by this browser.";
					}
				}

				$scope.publishLocation = function(fieldame) {
					var latlon = $scope._Data[fieldame];
					if (latlon) {
						var payload = [];
						payload.push({
							"location" : latlon
						});
						$scope.eventBus.fireEvent("LOCATION_EVENT", payload);
					} else {
						$scope.eventBus.fireEvent(NotificationConstants.ERROR,
								"Your location field is empty..");
					}

				}
				
		        $scope.getDateTime = function(id, fieldType){
		        	var _scope = $scope;
		        	var value = _scope._Data[id];
		        	if(fieldType == "DateTime")
		        		return moment(value).format('MM/DD/YYYY h:mm a');
		        	else if(fieldType == "DateOnly")
		        		return moment(value).format('MM/DD/YYYY');
		        }
		        
/*		        $scope.csvToStringArray = function(id){
		        	var _scope = $scope;
		        	var value = _scope._Data[id];
		        	if(typeof(value) == "string"){		        		
		        		_scope._Data[id] = value.split(",");
		        	} 
		        	return _scope._Data[id];
		        }*/

				
				$scope.link = function(element, attrs) {
					//console.log("Linking AgileApps Directive Controller");
					console.log("Link testing...")

				}

			},

			disableLoader : function() {
				jQuery(".loader-img").hide();
			}

		});

AABaseController.$inject = [ '$scope', 'RestServiceProvider', 'EventBus' ];
