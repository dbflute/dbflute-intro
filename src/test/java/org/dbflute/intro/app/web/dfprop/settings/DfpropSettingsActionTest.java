/*
 * Copyright 2014-2026 the original author or authors.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND,
 * either express or implied. See the License for the specific language
 * governing permissions and limitations under the License.
 */
package org.dbflute.intro.app.web.dfprop.settings;

import org.dbflute.intro.app.web.dfprop.settings.DfpropSettingsUpdateBody.ClientPart;
import org.dbflute.intro.unit.UnitIntroTestCase;

/**
 * @author Nitjsefnie
 */
public class DfpropSettingsActionTest extends UnitIntroTestCase {

    /**
     * 制御文字 ({ } ; =) を含む値を保存しても、同じ値がそのまま読み戻せることを確認する。
     */
    public void test_edit_controlMark() {
        // ## Arrange ##
        DfpropSettingsAction action = new DfpropSettingsAction();
        inject(action);
        DfpropSettingsResult before = validateJsonData(action.index(TEST_CLIENT_PROJECT)).getJsonResult();
        DfpropSettingsUpdateBody body = new DfpropSettingsUpdateBody();
        body.client = new ClientPart();
        body.client.databaseCode = before.databaseCode;
        body.client.languageCode = before.languageCode;
        body.client.containerCode = before.containerCode;
        body.client.packageBase = before.packageBase;
        body.client.jdbcDriverFqcn = before.jdbcDriverFqcn;
        body.client.dbfluteVersion = before.dbfluteVersion;
        ClientPart.DatabaseSettingsPart settings = new ClientPart.DatabaseSettingsPart();
        settings.url = "jdbc:sqlserver://localhost:1433;databaseName=maihamadb";
        settings.schema = "{maihama}";
        settings.user = "pa}ss";
        settings.password = "pass;word=";
        body.client.mainSchemaSettings = settings;

        // ## Act ##
        action.edit(TEST_CLIENT_PROJECT, body);

        // ## Assert ##
        DfpropSettingsResult result = validateJsonData(action.index(TEST_CLIENT_PROJECT)).getJsonResult();
        assertEquals(settings.url, result.mainSchemaSettings.url);
        assertEquals(settings.schema, result.mainSchemaSettings.schema);
        assertEquals(settings.user, result.mainSchemaSettings.user);
        assertEquals(settings.password, result.mainSchemaSettings.password);
    }
}
