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
package org.dbflute.intro.app.web.dfprop.schemasync;

import org.dbflute.intro.unit.UnitIntroTestCase;

/**
 * @author Nitjsefnie
 */
public class DfpropSchemasyncActionTest extends UnitIntroTestCase {

    /**
     * 制御文字 ({ } ; =) を含む値を保存しても、同じ値がそのまま読み戻せることを確認する。
     */
    public void test_edit_controlMark() {
        // ## Arrange ##
        DfpropSchemasyncAction action = new DfpropSchemasyncAction();
        inject(action);
        DfpropSchemaSyncEditBody body = new DfpropSchemaSyncEditBody();
        body.url = "jdbc:sqlserver://localhost:1433;databaseName=maihamadb";
        body.schema = "{maihama}";
        body.user = "pa}ss";
        body.password = "pass;word=";
        body.isSuppressCraftDiff = true;

        // ## Act ##
        action.edit(TEST_CLIENT_PROJECT, body);

        // ## Assert ##
        DfpropSchemaSyncCheckResult result = validateJsonData(action.index(TEST_CLIENT_PROJECT)).getJsonResult();
        assertEquals(body.url, result.url);
        assertEquals(body.schema, result.schema);
        assertEquals(body.user, result.user);
        assertEquals(body.password, result.password);
        assertEquals(body.isSuppressCraftDiff, result.isSuppressCraftDiff);
    }
}
